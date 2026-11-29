import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// "/media/<picture id>": shows one uploaded picture (Phase 3, Milestone 3.4).
//
// Pictures live in a PRIVATE storage folder: there is no public address for
// them. Every <img> in the dashboard, editor and preview points here instead.
// This asks the database for the picture, as the signed-in person; the
// database's rules only answer for their own pictures (and only after
// two-step, when that's on). If it's theirs, Supabase makes a link that
// works for one hour, and the browser is sent there.
//
// Phase 5 (publishing) gives live websites their own public copies; this
// address is only for the person editing.

const ONE_HOUR = 60 * 60;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: NextRequest, { params }: RouteContext<"/media/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: picture } = await supabase.from("media").select("path").eq("id", id).maybeSingle();
  if (!picture) return new NextResponse("Not found", { status: 404 });

  const { data: link } = await supabase.storage.from("media").createSignedUrl(picture.path as string, ONE_HOUR);
  if (!link?.signedUrl) return new NextResponse("Not found", { status: 404 });

  const response = NextResponse.redirect(link.signedUrl, 302);
  // The browser may reuse this for 5 minutes, and only for this person ("private").
  response.headers.set("Cache-Control", "private, max-age=300");
  return response;
}
