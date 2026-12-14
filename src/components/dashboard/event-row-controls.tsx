import { IconPin, IconStar } from "@tabler/icons-react";
import type { Locale } from "@/types/sportbook";
import { t } from "@/lib/i18n";

type EventRowControlsProps = {
  locale: Locale;
};

/** P5.5 — reference dashboard-game pin + favorite controls (mock). */
export function EventRowControls({ locale }: EventRowControlsProps) {
  return (
    <div
      className="hidden w-[var(--layout-match-controls-width)] shrink-0 flex-col items-center gap-0.5 border-r border-border-list pr-1.5 lg:flex"
      data-region="match-row-controls"
    >
      <button
        type="button"
        className="flex size-5 cursor-default items-center justify-center rounded-sm border-0 bg-transparent p-0 text-text-muted/70"
        tabIndex={-1}
        aria-label={t(locale, "match.normal.pin")}
      >
        <IconPin className="size-4" stroke={1.75} aria-hidden />
      </button>
      <button
        type="button"
        className="flex size-5 cursor-default items-center justify-center rounded-sm border-0 bg-transparent p-0 text-accent-cta"
        tabIndex={-1}
        aria-label={t(locale, "match.normal.favorite")}
      >
        <IconStar className="size-4" stroke={1.75} aria-hidden />
      </button>
    </div>
  );
}