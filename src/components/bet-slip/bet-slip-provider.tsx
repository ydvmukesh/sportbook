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
  parseSavedCouponSnapshot,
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
  toggleBuilderOutcome: (selection: BetSelection, outcomeLabel: string) => void;
  removeBuilderOutcome: (eventId: string, outcomeId: string) => void;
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
  return parseSavedCouponSnapshot(raw);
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

  const toggleBuilderOutcome = useCallback(
    (selection: BetSelection, outcomeLabel: string) => {
      setSelections((prev) => {
        const existing = prev.find((s) => s.eventId === selection.eventId);
        if (!existing) {
          return [
            ...prev,
            {
              ...selection,
              incompatibleOutcomes: [
                { id: selection.id, label: outcomeLabel, incompatible: false },
              ],
            },
          ];
        }
        const currentList = existing.incompatibleOutcomes ?? [
          {
            id: existing.id,
            label: outcomeLabel,
            incompatible: false,
          },
        ];
        const exists = currentList.some((o) => o.id === selection.id);
        const nextList = exists
          ? currentList.filter((o) => o.id !== selection.id)
          : [
              ...currentList,
              { id: selection.id, label: outcomeLabel, incompatible: true },
            ];
        if (nextList.length === 0) {
          return prev.filter((s) => s.eventId !== selection.eventId);
        }
        const normalized = nextList.map((o, idx) => ({
          ...o,
          incompatible: idx > 0,
        }));
        return prev.map((s) =>
          s.eventId === selection.eventId
            ? {
                ...s,
                id: normalized[0].id,
                incompatibleOutcomes: normalized,
              }
            : s,
        );
      });
    },
    [],
  );

  const removeBuilderOutcome = useCallback(
    (eventId: string, outcomeId: string) => {
      setSelections((prev) =>
        prev.flatMap((s) => {
          if (s.eventId !== eventId) return [s];
          const nextList = (s.incompatibleOutcomes ?? []).filter(
            (o) => o.id !== outcomeId,
          );
          if (nextList.length === 0) return [];
          const normalized = nextList.map((o, idx) => ({
            ...o,
            incompatible: idx > 0,
          }));
          return [
            {
              ...s,
              id: normalized[0].id,
              incompatibleOutcomes: normalized,
            },
          ];
        }),
      );
    },
    [],
  );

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
      toggleBuilderOutcome,
      removeBuilderOutcome,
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
      toggleBuilderOutcome,
      removeBuilderOutcome,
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