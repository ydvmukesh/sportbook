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

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isFiniteOdds(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

/** REL-001 — structural validation for persisted slip rows. */
export function isValidBetSelection(value: unknown): value is BetSelection {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  if (!isNonEmptyString(row.id)) return false;
  if (!isNonEmptyString(row.eventId)) return false;
  if (!isNonEmptyString(row.homeNameKey)) return false;
  if (!isNonEmptyString(row.awayNameKey)) return false;
  if (!isNonEmptyString(row.outcomeLabelKey)) return false;
  if (!isFiniteOdds(row.odds)) return false;
  if (row.trend !== undefined && row.trend !== "up" && row.trend !== "down") {
    return false;
  }
  if (row.isLive !== undefined && typeof row.isLive !== "boolean") return false;
  if (row.blocked !== undefined && typeof row.blocked !== "boolean") return false;
  if (row.expired !== undefined && typeof row.expired !== "boolean") return false;
  if (row.scoreText !== undefined && typeof row.scoreText !== "string") return false;
  return true;
}

/** Drops invalid rows; never throws. */
export function sanitizeBetSelections(items: unknown): BetSelection[] {
  if (!Array.isArray(items)) return [];
  const valid: BetSelection[] = [];
  for (const item of items) {
    if (isValidBetSelection(item)) {
      valid.push(item);
    }
  }
  return valid;
}

/** Parse stored JSON; malformed payloads return null. Invalid rows are dropped. */
export function parseSavedCouponSnapshot(raw: string): SavedCouponSnapshot | null {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as Record<string, unknown>;
    if (!isNonEmptyString(record.savedAt)) return null;
    const selections = sanitizeBetSelections(record.selections);
    if (selections.length === 0) return null;
    return { savedAt: record.savedAt, selections };
  } catch {
    return null;
  }
}

export function readSavedCoupon(): SavedCouponSnapshot | null {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return null;
  return parseSavedCouponSnapshot(raw);
}

export function writeSavedCoupon(selections: BetSelection[]): void {
  if (typeof window === "undefined") return;
  const sanitized = sanitizeBetSelections(selections);
  if (sanitized.length === 0) return;
  const snapshot: SavedCouponSnapshot = {
    savedAt: new Date().toISOString(),
    selections: sanitized,
  };
  safeSetItem(STORAGE_KEY, JSON.stringify(snapshot));
  notifySavedCouponChanged();
}

export function clearSavedCoupon(): void {
  if (typeof window === "undefined") return;
  safeRemoveItem(STORAGE_KEY);
  notifySavedCouponChanged();
}