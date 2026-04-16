import { createHash } from "crypto";

export const ADMIN_COOKIE_NAME = "air_doudou_admin";

export function buildAdminSessionToken(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function isValidAdminSession(cookieToken: string | undefined, secret: string | undefined): boolean {
  if (!cookieToken || !secret) return false;
  return cookieToken === buildAdminSessionToken(secret);
}
