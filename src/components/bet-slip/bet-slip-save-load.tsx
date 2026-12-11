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
  "flex-1 cursor-pointer rounded-sb-sm border border-sb-border-subtle bg-sb-surface-panel",
  "px-sb-2 py-1.5 text-sb-xs font-semibold tracking-wide text-sb-nav-mid uppercase",
  "hover:bg-sb-sidebar-row-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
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
      setStatusKey("betSlip.saveNothing");
      return;
    }
    setStatusKey("betSlip.saved");
  }

  function onLoad() {
    if (!loadSlipFromStorage()) {
      setStatusKey("betSlip.loadMissing");
      return;
    }
    setStatusKey("betSlip.loaded");
  }

  const canLoad = Boolean(savedSnapshot?.selections.length);

  return (
    <div
      data-sb="coupon-save-load"
      className="mb-sb-2 border-b border-sb-border-subtle pb-sb-2"
    >
      <div className="flex gap-sb-2">
        <button
          type="button"
          className={actionBtn}
          onClick={onSave}
          disabled={selections.length === 0}
        >
          {t(locale, "betSlip.save")}
        </button>
        <button
          type="button"
          className={actionBtn}
          onClick={onLoad}
          disabled={!canLoad}
        >
          {t(locale, "betSlip.load")}
        </button>
      </div>
      {statusKey ? (
        <p
          role="status"
          aria-live="polite"
          className="mt-sb-1 text-sb-2xs leading-[1.35] text-sb-accent-cta"
        >
          {t(locale, statusKey)}
        </p>
      ) : null}
    </div>
  );
}