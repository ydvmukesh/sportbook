"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { useBetSlip } from "./bet-slip-provider";

type BetSlipSaveLoadProps = {
  locale: Locale;
};

const actionBtn = cn(
  "flex-1 cursor-pointer rounded-sm border border-border-subtle bg-surface-panel",
  "px-2 py-1.5 text-xs font-semibold tracking-wide text-nav-mid uppercase",
  "hover:bg-sidebar-row-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
  "disabled:cursor-not-allowed disabled:opacity-45",
);

export function BetSlipSaveLoad({ locale }: BetSlipSaveLoadProps) {
  const {
    selections,
    savedSnapshot,
    saveSlipToStorage,
    loadSlipFromStorage,
  } = useBetSlip();
  const [statusKey, setStatusKey] = useState<string | null>(null);

  function onSave() {
    if (!saveSlipToStorage()) {
      setStatusKey("betSlip.normal.saveNothing");
      return;
    }
    setStatusKey("betSlip.normal.saved");
  }

  function onLoad() {
    if (!loadSlipFromStorage()) {
      setStatusKey("betSlip.normal.loadMissing");
      return;
    }
    setStatusKey("betSlip.normal.loaded");
  }

  const canLoad = Boolean(savedSnapshot?.selections.length);

  return (
    <div
      data-ui="coupon-save-load"
      className="mb-2 border-b border-border-subtle pb-2"
    >
      <div className="flex gap-2">
        <button
          type="button"
          className={actionBtn}
          onClick={onSave}
          disabled={selections.length === 0}
        >
          {t(locale, "betSlip.normal.save")}
        </button>
        <button
          type="button"
          className={actionBtn}
          onClick={onLoad}
          disabled={!canLoad}
        >
          {t(locale, "betSlip.normal.load")}
        </button>
      </div>
      {statusKey ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-1 text-2xs leading-[1.35] text-accent-cta"
        >
          {t(locale, statusKey)}
        </p>
      ) : null}
    </div>
  );
}