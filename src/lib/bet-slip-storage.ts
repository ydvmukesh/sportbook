import type { BetSelection } from "@/types/sportbook";

const STORAGE_KEY = "sportbook:coupon:v1";

const savedCouponListeners = new Set<() => void>();

export function subscribeSavedCoupon(listener: () => void): () => void {
  savedCouponListeners.add(listener);
  return () => {
    savedCouponListeners.delete(listener);
  };
}

export function notifySavedCouponChanged(): void {
  savedCouponListeners.forEach((listener) => listener());
}

/** Stable string snapshot for useSyncExternalStore (server returns empty). */
export function readSavedCouponStorageRaw(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function getServerSavedCouponStorageRaw(): string {
  return "";
}

export type SavedCouponSnapshot = {
  savedAt: string;
  selections: BetSelection[];
};

export function readSavedCoupon(): SavedCouponSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedCouponSnapshot;
    if (!Array.isArray(parsed.selections)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSavedCoupon(selections: BetSelection[]): void {
  if (typeof window === "undefined") return;
  const snapshot: SavedCouponSnapshot = {
    savedAt: new Date().toISOString(),
    selections,
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  notifySavedCouponChanged();
}

export function clearSavedCoupon(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  notifySavedCouponChanged();
}