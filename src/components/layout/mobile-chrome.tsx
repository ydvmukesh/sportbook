"use client";

import { useId, useState } from "react";
import { BetSlipPanel } from "@/components/bet-slip/bet-slip-panel";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BottomSheet, SheetOverlay } from "@/components/layout/mobile-sheet";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MobileChromeProps = {
  locale: Locale;
};

/** Tablet header register (hidden on phone — edge rail handles registration). */
export function MobileHeaderActions({ locale }: MobileChromeProps) {
  const [regOpen, setRegOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setRegOpen(true)}
        className="hidden rounded bg-sb-accent-cta px-2.5 py-1 text-xs font-semibold text-white md:inline-flex lg:hidden"
      >
        {t(locale, "mobile.register")}
      </button>
      {regOpen ? (
        <SheetOverlay locale={locale} onClose={() => setRegOpen(false)}>
          <BottomSheet
            titleId={titleId}
            title={t(locale, "shell.registration")}
            onClose={() => setRegOpen(false)}
            locale={locale}
          >
            <RegistrationWidget locale={locale} />
          </BottomSheet>
        </SheetOverlay>
      ) : null}
    </>
  );
}

/** Tablet bottom bet slip bar (`md`–`lg-1` only). */
export function MobileBottomBar({ locale }: MobileChromeProps) {
  const [slipOpen, setSlipOpen] = useState(false);
  const { selections } = useBetSlip();
  const titleId = useId();

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 hidden gap-2 border-t border-sb-border-subtle bg-sb-surface-main p-2 shadow-lg md:flex lg:hidden">
        <button
          type="button"
          aria-label={t(locale, "mobile.openBetSlip")}
          onClick={() => setSlipOpen(true)}
          className="flex flex-1 items-center justify-center gap-2 rounded bg-sb-nav-deep px-3 py-2.5 text-sm font-semibold text-sb-text-on-nav"
        >
          {t(locale, "shell.betSlip")}
          {selections.length > 0 ? (
            <span className="rounded-full bg-sb-live px-2 py-0.5 text-xs text-white">
              {selections.length}
            </span>
          ) : null}
        </button>
      </div>
      {slipOpen ? (
        <SheetOverlay locale={locale} onClose={() => setSlipOpen(false)}>
          <BottomSheet
            titleId={titleId}
            title={t(locale, "shell.betSlip")}
            onClose={() => setSlipOpen(false)}
            locale={locale}
          >
            <BetSlipPanel locale={locale} />
          </BottomSheet>
        </SheetOverlay>
      ) : null}
    </>
  );
}