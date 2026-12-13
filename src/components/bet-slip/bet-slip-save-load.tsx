"use client";

import { IconDownload, IconUpload } from "@tabler/icons-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { useBetSlip } from "./bet-slip-provider";

type BetSlipSaveLoadProps = {
  locale: Locale;
};

const actionBtn = cn(
  "flex h-control min-h-control flex-1 cursor-pointer items-center justify-center gap-1.5 border-0 px-3",
  "text-md font-medium text-text-on-nav",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
  "disabled:cursor-not-allowed disabled:opacity-65",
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
    <div data-ui="coupon-save-load" className="flex flex-col">
      <div className="flex overflow-hidden rounded-md">
        <button
          type="button"
          className={cn(
            actionBtn,
            "bg-primary hover:bg-button-primary-hover",
          )}
          onClick={onSave}
          disabled={selections.length === 0}
        >
          <IconUpload className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
          <span>{t(locale, "betSlip.normal.save")}</span>
        </button>
        <button
          type="button"
          className={cn(
            actionBtn,
            "bg-primary-hover text-nav-toggle-text hover:bg-primary-emphasis hover:text-text-on-nav",
          )}
          onClick={onLoad}
          disabled={!canLoad}
        >
          <IconDownload className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
          <span>{t(locale, "betSlip.normal.load")}</span>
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