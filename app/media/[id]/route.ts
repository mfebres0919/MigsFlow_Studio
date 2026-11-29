import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// "/media/<picture id>": shows one uploaded picture (Phase 3, Milestone 3.4).
//
// Pictures live in a PRIVATE storage folder: there is no public address for
// them. Every <img> in the dashboard, editor and preview points here. This
// fetches the picture from storage AS the signed-in person (the storage
// rules only hand over their own pictures, and only after two-step when
// that's on) and sends it straight back.
//
// Why not just send the browser to a temporary Supabase link? It used to
// (2026-11-29), and Miguelle's two-account test showed the problem: that link
// works for ANYONE who has it, for an hour. Copied from one browser, it
// opened in another. Now the only address that exists is this one, and it
// shows nothing to anyone but the picture's owner.
//
// Phase 5 (publishing) gives live websites their own public copies; this
// address is only for the person editing.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const notFound = () => new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request: NextRequest, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) return notFound();

  const supabase = await createClient();
  const { data: picture } = await supabase.from("media").select("path, type").eq("id", id).maybeSingle();
  if (!picture) return notFound();

  const { data: file } = await supabase.storage.from("media").download(picture.path as string);
  if (!file) return notFound();

  return new NextResponse(file, {
    headers: {
      "Content-Type": (picture.type as string) || file.type,
      // Only this person's browser may keep a copy, for 5 minutes; nothing in
      // between (Netlify, a shared network) may store it. "Vary: Cookie": a
      // copy belongs to one sign-in, never handed to another.
      "Cache-Control": "private, max-age=300",
      Vary: "Cookie",
      // A picture, never run as a page or script, whatever is inside the file.
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
