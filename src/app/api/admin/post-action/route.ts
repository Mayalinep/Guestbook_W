import { NextRequest, NextResponse } from "next/server";
import { isValidAdminSession, ADMIN_COOKIE_NAME } from "@/lib/server/adminSession";
import { getSupabaseAdmin } from "@/lib/server/supabaseAdmin";

type AdminAction = "validate" | "reject" | "delete-hard" | "delete-soft";

function getMediaPathFromPublicUrl(mediaUrl: string): string | null {
  try {
    const url = new URL(mediaUrl);
    const match = url.pathname.match(/\/object\/public\/media\/(.+)/);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  let supabaseAdmin;
  try {
    supabaseAdmin = getSupabaseAdmin();
  } catch {
    return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 503 });
  }

  const secret = process.env.ADMIN_SECRET;
  const adminCookie = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!isValidAdminSession(adminCookie, secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const postId = typeof body?.postId === "string" ? body.postId : "";
  const action = body?.action as AdminAction | undefined;

  if (!postId || !action) {
    return NextResponse.json({ error: "Missing payload" }, { status: 400 });
  }

  if (action === "validate" || action === "reject") {
    const { error } = await supabaseAdmin
      .from("posts")
      .update({ status: action === "validate" ? "validated" : "rejected" })
      .eq("id", postId);
    if (error) return NextResponse.json({ error: "Action impossible." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (action === "delete-soft") {
    const { error } = await supabaseAdmin
      .from("posts")
      .update({ status: "archived", deleted_at: new Date().toISOString(), deleted_by_admin: true })
      .eq("id", postId);
    if (error) return NextResponse.json({ error: "Action impossible." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  const { data: post, error: fetchError } = await supabaseAdmin
    .from("posts")
    .select("media_url")
    .eq("id", postId)
    .single();

  if (fetchError) {
    return NextResponse.json({ error: "Post introuvable." }, { status: 404 });
  }

  const { error: deleteError } = await supabaseAdmin.from("posts").delete().eq("id", postId);
  if (deleteError) {
    return NextResponse.json({ error: "Suppression impossible." }, { status: 500 });
  }

  const mediaUrl = post?.media_url as string | null | undefined;
  if (mediaUrl) {
    const path = getMediaPathFromPublicUrl(mediaUrl);
    if (path) {
      await supabaseAdmin.storage.from("media").remove([path]);
    }
  }

  return NextResponse.json({ ok: true });
}
