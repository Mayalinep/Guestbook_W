import type { UserProfile } from "@/types";

const STORAGE_KEY = "air_doudou_user";

export function getUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    // Migration ancien format (first_name + last_name → name)
    if (parsed.first_name !== undefined || parsed.last_name !== undefined) {
      const migrated: UserProfile = {
        id: parsed.id,
        name: `${parsed.first_name ?? ""} ${parsed.last_name ?? ""}`.trim(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }
    return parsed as UserProfile;
  } catch {
    return null;
  }
}

export function saveUser(name: string): UserProfile {
  const user: UserProfile = {
    id: crypto.randomUUID(),
    name: name.trim(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}
