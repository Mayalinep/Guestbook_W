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

export function saveUser(name: string): UserProfile {
  const user: UserProfile = {
    id: crypto.randomUUID(),
    name: name.trim(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return user;
}
