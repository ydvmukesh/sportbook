"use client";

import { SbButton } from "@/components/ui/sb-button";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RightRailRegistrationFooterProps = {
  locale: Locale;
};

/** Sticky reference CTA — scrolls to registration block (`#sb-registration-heading`). */
export function RightRailRegistrationFooter({
  locale,
}: RightRailRegistrationFooterProps) {
  return (
    <SbButton
      href="#sb-registration-heading"
      variant="secondary"
      data-region="right-rail-registration-cta"
      className="w-full rounded-lg text-md font-bold tracking-wide uppercase"
    >
      {t(locale, "shell.normal.registration")}
    </SbButton>
  );
}