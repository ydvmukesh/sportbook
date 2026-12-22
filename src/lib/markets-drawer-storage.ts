import { safeGetItem, safeRemoveItem, safeSetItem } from "@/lib/safe-storage";

/** REL-002 — prefixed storage key (replaces `sb_markets_drawer_state_v1`). */
export const MARKETS_DRAWER_STORAGE_KEY = "sportbook:markets-drawer:v1";

const LEGACY_MARKETS_DRAWER_STORAGE_KEY = "sb_markets_drawer_state_v1";

export type PersistedMarketsDrawerState = {
  collapsedGroups: Record<string, boolean>;
  pinnedGroups: string[];
  quickEventsOpen: boolean;
  statsOpen: boolean;
};

const DEFAULT_STATE: PersistedMarketsDrawerState = {
  collapsedGroups: {},
  pinnedGroups: [],
  quickEventsOpen: false,
  statsOpen: false,
};

function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.values(value).every((v) => typeof v === "boolean");
}

export function isValidMarketsDrawerState(
  value: unknown,
): value is PersistedMarketsDrawerState {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  if (!isBooleanRecord(row.collapsedGroups)) return false;
  if (!Array.isArray(row.pinnedGroups)) return false;
  if (!row.pinnedGroups.every((id) => typeof id === "string")) return false;
  if (typeof row.quickEventsOpen !== "boolean") return false;
  if (typeof row.statsOpen !== "boolean") return false;
  return true;
}

function parseRaw(raw: string | null): PersistedMarketsDrawerState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isValidMarketsDrawerState(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function migrateLegacyKey(): PersistedMarketsDrawerState | null {
  const legacy = parseRaw(safeGetItem(LEGACY_MARKETS_DRAWER_STORAGE_KEY));
  if (!legacy) return null;
  safeSetItem(MARKETS_DRAWER_STORAGE_KEY, JSON.stringify(legacy));
  safeRemoveItem(LEGACY_MARKETS_DRAWER_STORAGE_KEY);
  return legacy;
}

export function readMarketsDrawerState(): PersistedMarketsDrawerState {
  const current = parseRaw(safeGetItem(MARKETS_DRAWER_STORAGE_KEY));
  if (current) return current;
  const migrated = migrateLegacyKey();
  if (migrated) return migrated;
  return DEFAULT_STATE;
}

export function writeMarketsDrawerState(state: PersistedMarketsDrawerState): void {
  if (!isValidMarketsDrawerState(state)) return;
  safeSetItem(MARKETS_DRAWER_STORAGE_KEY, JSON.stringify(state));
}