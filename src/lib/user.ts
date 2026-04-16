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
    // Normaliser la casse si nécessaire
    const normalized = capitalizeName(parsed.name);
    if (normalized !== parsed.name) {
      const fixed = { ...parsed, name: normalized };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fixed));
      return fixed;
    }
    return parsed as UserProfile;
  } catch {
    return null;
  }
}

function capitalizeName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

export function saveUserSession(profile: UserProfile): UserProfile {
  const user: UserProfile = {
    id: profile.id,
    name: capitalizeName(profile.name),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

export function clearUserSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
