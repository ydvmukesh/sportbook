"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  notifySavedCouponChanged,
  readSavedCoupon,
  readSavedCouponStorageRaw,
  subscribeSavedCoupon,
  writeSavedCoupon,
  getServerSavedCouponStorageRaw,
  type SavedCouponSnapshot,
} from "@/lib/bet-slip-storage";
import type { BetSelection } from "@/types/sportbook";

type BetSlipContextValue = {
  selections: BetSelection[];
  addSelection: (selection: BetSelection) => void;
  addSelections: (items: BetSelection[]) => void;
  removeSelection: (id: string) => void;
  clearAll: () => void;
  totalOdds: number;
  savedSnapshot: SavedCouponSnapshot | null;
  saveSlipToStorage: () => boolean;
  loadSlipFromStorage: () => boolean;
  refreshSavedSnapshot: () => void;
};

const BetSlipContext = createContext<BetSlipContextValue | null>(null);

function parseSavedCouponRaw(raw: string): SavedCouponSnapshot | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SavedCouponSnapshot;
    if (!Array.isArray(parsed.selections)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function BetSlipProvider({ children }: { children: ReactNode }) {
  const [selections, setSelections] = useState<BetSelection[]>([]);

  const savedCouponRaw = useSyncExternalStore(
    subscribeSavedCoupon,
    readSavedCouponStorageRaw,
    getServerSavedCouponStorageRaw,
  );

  const savedSnapshot = useMemo(
    () => parseSavedCouponRaw(savedCouponRaw),
    [savedCouponRaw],
  );

  const refreshSavedSnapshot = useCallback(() => {
    notifySavedCouponChanged();
  }, []);

  const addSelection = useCallback((selection: BetSelection) => {
    setSelections((prev) => {
      const withoutEvent = prev.filter((s) => s.eventId !== selection.eventId);
      return [...withoutEvent, selection];
    });
  }, []);

  const addSelections = useCallback((items: BetSelection[]) => {
    setSelections((prev) => {
      const byEvent = new Map(prev.map((s) => [s.eventId, s]));
      for (const item of items) {
        byEvent.set(item.eventId, item);
      }
      return [...byEvent.values()];
    });
  }, []);

  const removeSelection = useCallback((id: string) => {
    setSelections((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setSelections([]);
  }, []);

  const saveSlipToStorage = useCallback(() => {
    if (selections.length === 0) return false;
    writeSavedCoupon(selections);
    return true;
  }, [selections]);

  const loadSlipFromStorage = useCallback(() => {
    const snap = readSavedCoupon();
    if (!snap || snap.selections.length === 0) return false;
    setSelections(snap.selections);
    return true;
  }, []);

  const totalOdds = useMemo(
    () =>
      selections.reduce((product, s) => product * s.odds, selections.length ? 1 : 0),
    [selections],
  );

  const value = useMemo(
    () => ({
      selections,
      addSelection,
      addSelections,
      removeSelection,
      clearAll,
      totalOdds,
      savedSnapshot,
      saveSlipToStorage,
      loadSlipFromStorage,
      refreshSavedSnapshot,
    }),
    [
      selections,
      addSelection,
      addSelections,
      removeSelection,
      clearAll,
      totalOdds,
      savedSnapshot,
      saveSlipToStorage,
      loadSlipFromStorage,
      refreshSavedSnapshot,
    ],
  );

  return (
    <BetSlipContext.Provider value={value}>{children}</BetSlipContext.Provider>
  );
}

export function useBetSlip(): BetSlipContextValue {
  const ctx = useContext(BetSlipContext);
  if (!ctx) {
    throw new Error("useBetSlip must be used within BetSlipProvider");
  }
  return ctx;
}