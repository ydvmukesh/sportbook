"use client";

import { useId, useState } from "react";
import { BetSlipPanel } from "@/components/bet-slip/bet-slip-panel";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BottomSheet, SheetOverlay } from "@/components/layout/mobile-sheet";
import { t } from "@/lib/i18n";
import type { Locale, RegistrationReferenceFeed } from "@/types/sportbook";

type MobileChromeProps = {
  locale: Locale;
  registrationReference: RegistrationReferenceFeed;
};

/** Tablet header register (hidden on phone — edge rail handles registration). */
export function MobileHeaderActions({
  locale,
  registrationReference,
}: MobileChromeProps) {
  const [regOpen, setRegOpen] = useState(false);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => setRegOpen(true)}
        className="hidden rounded bg-accent-cta px-2.5 py-1 text-xs font-semibold text-white md:inline-flex lg:hidden"
      >
        {t(locale, "mobile.normal.register")}
      </button>
      {regOpen ? (
        <SheetOverlay locale={locale} onClose={() => setRegOpen(false)}>
          <BottomSheet
            titleId={titleId}
            title={t(locale, "shell.normal.registration")}
            onClose={() => setRegOpen(false)}
            locale={locale}
          >
            <RegistrationWidget
              locale={locale}
              registrationReference={registrationReference}
            />
          </BottomSheet>
        </SheetOverlay>
      ) : null}
    </>
  );
}

/** Tablet bottom bet slip bar (`md`–`lg-1` only). */
export function MobileBottomBar({ locale }: Pick<MobileChromeProps, "locale">) {
  const [slipOpen, setSlipOpen] = useState(false);
  const { selections } = useBetSlip();
  const titleId = useId();

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 hidden gap-2 border-t border-border-subtle bg-surface-main p-2 shadow-lg md:flex lg:hidden">
        <button
          type="button"
          aria-label={t(locale, "mobile.normal.openBetSlip")}
          onClick={() => setSlipOpen(true)}
          className="flex flex-1 items-center justify-center gap-2 rounded bg-nav-deep px-3 py-2.5 text-sm font-semibold text-text-on-nav"
        >
          {t(locale, "shell.normal.betSlip")}
          {selections.length > 0 ? (
            <span className="rounded-full bg-live px-2 py-0.5 text-xs text-white">
              {selections.length}
            </span>
          ) : null}
        </button>
      </div>
      {slipOpen ? (
        <SheetOverlay locale={locale} onClose={() => setSlipOpen(false)}>
          <BottomSheet
            titleId={titleId}
            title={t(locale, "shell.normal.betSlip")}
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