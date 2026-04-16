import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

const PIN_REGEX = /^\d{4,6}$/;
const HASH_PREFIX = "s1";
const SCRYPT_KEY_LENGTH = 64;

type AttemptState = { count: number; resetAt: number };

const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 8;
const attempts = new Map<string, AttemptState>();

export function normalizeFirstName(value: string): string {
  return value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function formatFirstName(value: string): string {
  return value
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function isValidPin(pin: string): boolean {
  return PIN_REGEX.test(pin);
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `${HASH_PREFIX}$${salt}$${hash}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== HASH_PREFIX) return false;
  const salt = parts[1];
  const hashHex = parts[2];
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(pin, salt, SCRYPT_KEY_LENGTH);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export function isRecoveryRateLimited(key: string): boolean {
  const now = Date.now();
  const state = attempts.get(key);
  if (!state || state.resetAt <= now) return false;
  return state.count >= MAX_ATTEMPTS;
}

export function markRecoveryAttempt(key: string, success: boolean) {
  if (success) {
    attempts.delete(key);
    return;
  }
  const now = Date.now();
  const state = attempts.get(key);
  if (!state || state.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + ATTEMPT_WINDOW_MS });
    return;
  }
  attempts.set(key, { ...state, count: state.count + 1 });
}
