import type { UserProfile } from "@/types";

const STORAGE_KEY = "air_doudou_user";

export function getUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveUser(first_name: string, last_name: string): UserProfile {
  const user: UserProfile = {
    id: crypto.randomUUID(),
    first_name,
    last_name,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}

export function formatUserName(user: UserProfile): string {
  return `${user.first_name} ${user.last_name}`;
}
