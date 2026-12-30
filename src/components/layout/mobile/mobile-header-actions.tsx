"use client";

import { useId, useState } from "react";
import { RegistrationWidget } from "@/components/registration/registration-widget";
import { BottomSheet, SheetOverlay } from "@/components/layout/mobile/mobile-sheet";
import { t } from "@/lib/i18n";
import type { Locale, RegistrationReferenceFeed } from "@/types/sportbook";

export type MobileHeaderActionsProps = {
  locale: Locale;
  registrationReference: RegistrationReferenceFeed;
};

/** Tablet header register (hidden on phone — edge rail handles registration). */
export function MobileHeaderActions({
  locale,
  registrationReference,
}: MobileHeaderActionsProps) {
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