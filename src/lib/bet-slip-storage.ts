import { safeGetItem, safeRemoveItem, safeSetItem } from "@/lib/safe-storage";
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
  return safeGetItem(STORAGE_KEY) ?? "";
}

export function getServerSavedCouponStorageRaw(): string {
  return "";
}

export type SavedCouponSnapshot = {
  savedAt: string;
  selections: BetSelection[];
};

export function readSavedCoupon(): SavedCouponSnapshot | null {
  try {
    const raw = safeGetItem(STORAGE_KEY);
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
  safeSetItem(STORAGE_KEY, JSON.stringify(snapshot));
  notifySavedCouponChanged();
}

export function clearSavedCoupon(): void {
  if (typeof window === "undefined") return;
  safeRemoveItem(STORAGE_KEY);
  notifySavedCouponChanged();
}