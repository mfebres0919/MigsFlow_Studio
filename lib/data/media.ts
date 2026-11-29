import type { MediaItem } from "@/lib/types";
import { fileNameFor, prepareImage } from "@/lib/media/prepare-image";
import { createClient } from "@/lib/supabase/client";

// The doorway for uploaded pictures (see lib/data/README.md).
//
// Since Milestone 3.4 pictures are kept in Supabase Storage, in a private
// folder per account ("media/<account id>/<picture id>"), and listed in the
// "media" table (supabase/migrations/0003_media.sql). The database's rules
// let each person reach only their own pictures. They're shown through
// Studio's own address /media/<id> (app/media/[id]/route.ts).
// (Before 3.4 they lived in this browser's IndexedDB, on one computer only.)

const BUCKET = "media";

type MediaRow = { id: string; name: string; type: string; width: number; height: number; size: number; created_at: string };

const fromRow = (row: MediaRow): MediaItem => ({
  id: row.id,
  name: row.name,
  type: row.type,
  width: row.width,
  height: row.height,
  size: row.size,
  createdAt: row.created_at,
});

/** Who is signed in: their id names their folder. */
async function myId(): Promise<string> {
  const { data } = await createClient().auth.getUser();
  if (!data.user) throw new Error("You're signed out. Sign in again to upload pictures.");
  return data.user.id;
}

/** Turns a storage or database refusal into words a person can act on. */
function uploadProblem(message: string | undefined): Error {
  if (message && /row-level security|violates|policy/i.test(message)) {
    return new Error("You've reached the limit of 300 pictures. Delete some you don't use, then try again.");
  }
  if (message && /exceeded|too large|size/i.test(message)) return new Error("That picture is too large. The limit is 5 MB.");
  return new Error("The picture couldn't be uploaded. Check your connection and try again.");
}

/** Checks, shrinks and uploads a picture the customer chose. Returns its details. */
export async function uploadImage(file: File): Promise<MediaItem> {
  const prepared = await prepareImage(file);
  const supabase = createClient();
  const id = crypto.randomUUID();
  const path = `${await myId()}/${id}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, prepared.blob, { contentType: prepared.type, upsert: false });
  if (uploadError) throw uploadProblem(uploadError.message);

  const { data, error } = await supabase
    .from("media")
    .insert({
      id,
      path,
      name: fileNameFor(file.name, prepared.type),
      type: prepared.type,
      width: prepared.width,
      height: prepared.height,
      size: prepared.blob.size,
    })
    .select("id, name, type, width, height, size, created_at")
    .single();
  if (error) {
    // Don't leave a file behind that the library doesn't list.
    await supabase.storage.from(BUCKET).remove([path]);
    throw uploadProblem(error.message);
  }
  return fromRow(data as MediaRow);
}

/** Every picture the customer has uploaded, newest first. */
export async function listMedia(): Promise<MediaItem[]> {
  const { data, error } = await createClient()
    .from("media")
    .select("id, name, type, width, height, size, created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error("We couldn't load your pictures just now.");
  return (data as MediaRow[]).map(fromRow);
}

/** Deletes an uploaded picture for good. Anywhere it was used will show an empty space. */
export async function deleteMedia(id: string): Promise<void> {
  const supabase = createClient();
  const path = `${await myId()}/${id}`;
  const { error } = await supabase.from("media").delete().eq("id", id);
  if (error) throw new Error("The picture couldn't be deleted just now. Try again.");
  await supabase.storage.from(BUCKET).remove([path]);
}

/**
 * Swaps an uploaded picture for a new file while keeping its id, so every
 * website that uses the old picture shows the new one, with nothing to re-pick.
 */
export async function replaceImage(id: string, file: File): Promise<MediaItem> {
  const prepared = await prepareImage(file);
  const supabase = createClient();
  const path = `${await myId()}/${id}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(path, prepared.blob, { contentType: prepared.type, upsert: true });
  if (uploadError) throw uploadProblem(uploadError.message);

  const { data, error } = await supabase
    .from("media")
    .update({
      name: fileNameFor(file.name, prepared.type),
      type: prepared.type,
      width: prepared.width,
      height: prepared.height,
      size: prepared.blob.size,
      created_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id, name, type, width, height, size, created_at")
    .single();
  if (error) throw uploadProblem(error.message);
  return fromRow(data as MediaRow);
}
