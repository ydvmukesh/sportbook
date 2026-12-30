"use client";

import { useId, useState } from "react";
import { RightRailBetSlipBand } from "@/components/layout/shell/right-rail-bet-slip-band";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { BottomSheet, SheetOverlay } from "@/components/layout/mobile/mobile-sheet";
import { layoutColumnMobileRight } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, RegistrationReferenceFeed } from "@/types/sportbook";

type MobileEdgeRailProps = {
  locale: Locale;
  registrationReference: RegistrationReferenceFeed;
};

/** P2.4 — vertical edge controls (reference mobile.webp). */
export function MobileEdgeRail({
  locale,
  registrationReference,
}: MobileEdgeRailProps) {
  const [regOpen, setRegOpen] = useState(false);
  const [slipOpen, setSlipOpen] = useState(false);
  const { selections } = useBetSlip();
  const regTitleId = useId();
  const slipTitleId = useId();

  return (
    <>
      <aside
        data-layout-column="mobile-right"
        className={cn(
          layoutColumnMobileRight,
          "flex min-h-0 w-mobile-edge-rail max-w-mobile-edge-rail shrink-0 flex-col gap-1 border-l border-border-subtle bg-page py-2",
        )}
      >
        <button
          type="button"
          onClick={() => setRegOpen(true)}
          className="mx-auto flex min-h-[7rem] w-[calc(100%-0.5rem)] items-center justify-center rounded-sm bg-accent-cta px-1 py-2 text-center text-[0.625rem] font-bold uppercase leading-tight tracking-wide text-white [writing-mode:vertical-rl] rotate-180"
        >
          {t(locale, "shell.normal.registration")}
        </button>
        <button
          type="button"
          aria-label={t(locale, "mobile.normal.openBetSlip")}
          onClick={() => setSlipOpen(true)}
          className="relative mx-auto flex min-h-[5rem] flex-1 w-[calc(100%-0.5rem)] items-center justify-center rounded-sm bg-nav-mid px-1 py-2 text-center text-[0.625rem] font-bold uppercase leading-tight tracking-wide text-text-on-nav [writing-mode:vertical-rl] rotate-180"
        >
          {t(locale, "shell.normal.betSlip")}
          {selections.length > 0 ? (
            <span className="absolute right-0.5 top-1 rounded-full bg-live px-1 text-[0.5625rem] text-white [writing-mode:horizontal-tb] rotate-180">
              {selections.length}
            </span>
          ) : null}
        </button>
      </aside>

      {regOpen ? (
        <SheetOverlay locale={locale} onClose={() => setRegOpen(false)}>
          <BottomSheet
            titleId={regTitleId}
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

      {slipOpen ? (
        <SheetOverlay locale={locale} onClose={() => setSlipOpen(false)}>
          <BottomSheet
            titleId={slipTitleId}
            title={t(locale, "shell.normal.betSlip")}
            onClose={() => setSlipOpen(false)}
            locale={locale}
          >
            <RightRailBetSlipBand locale={locale} showRegistrationFooter />
          </BottomSheet>
        </SheetOverlay>
      ) : null}
    </>
  );
}