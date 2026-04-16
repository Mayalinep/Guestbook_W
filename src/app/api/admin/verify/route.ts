import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, buildAdminSessionToken } from "@/lib/server/adminSession";

export async function POST(req: NextRequest) {
  const { code } = await req.json();
  const secret = process.env.ADMIN_SECRET;

  if (secret && code === secret) {
    const res = NextResponse.json({ ok: true });
    res.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: buildAdminSessionToken(secret),
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 24 * 60 * 60,
    });
    return res;
  }

  return NextResponse.json({ ok: false }, { status: 401 });
}
