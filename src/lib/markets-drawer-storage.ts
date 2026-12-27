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

export type PersistedDrawerPeriod = "regular" | "quick" | "stats";

const DETAIL_PERIOD_STORAGE_KEY = "sportbook:detail-period:v1";
const DETAIL_PERIOD_EVENT = "sportbook:detail-period-change";

export function readSelectedPeriod(): PersistedDrawerPeriod {
  const raw = safeGetItem(DETAIL_PERIOD_STORAGE_KEY);
  if (raw === "regular" || raw === "quick" || raw === "stats") return raw;
  return "regular";
}

export function writeSelectedPeriod(period: PersistedDrawerPeriod): void {
  safeSetItem(DETAIL_PERIOD_STORAGE_KEY, period);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DETAIL_PERIOD_EVENT));
  }
}

export function subscribeSelectedPeriod(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(DETAIL_PERIOD_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(DETAIL_PERIOD_EVENT, onStoreChange);
  };
}

export function getServerSelectedPeriod(): PersistedDrawerPeriod {
  return "regular";
}

export type PersistedDrawerViewMode = "list" | "builder" | "players";

const DETAIL_VIEW_MODE_STORAGE_KEY = "sportbook:detail-view-mode:v1";
const DETAIL_VIEW_MODE_EVENT = "sportbook:detail-view-mode-change";

export function readSelectedViewMode(): PersistedDrawerViewMode {
  const raw = safeGetItem(DETAIL_VIEW_MODE_STORAGE_KEY);
  if (raw === "list" || raw === "builder" || raw === "players") return raw;
  return "list";
}

export function writeSelectedViewMode(mode: PersistedDrawerViewMode): void {
  safeSetItem(DETAIL_VIEW_MODE_STORAGE_KEY, mode);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(DETAIL_VIEW_MODE_EVENT));
  }
}

export function subscribeSelectedViewMode(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(DETAIL_VIEW_MODE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(DETAIL_VIEW_MODE_EVENT, onStoreChange);
  };
}

export function getServerSelectedViewMode(): PersistedDrawerViewMode {
  return "list";
}