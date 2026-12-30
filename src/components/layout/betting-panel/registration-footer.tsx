import { SbButton } from "@/components/ui/sb-button";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type BettingPanelRegistrationFooterProps = {
  locale: Locale;
};

/** Sticky reference CTA — scrolls to registration block (`#sb-registration-heading`). */
export function RegistrationFooter({
  locale,
}: BettingPanelRegistrationFooterProps) {
  return (
    <SbButton
      href="#sb-registration-heading"
      variant="secondary"
      data-region="betting-panel-registration-cta"
      className="w-full rounded-lg text-md  tracking-wide uppercase"
    >
      {t(locale, "shell.normal.registration")}
    </SbButton>
  );
}