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
      className="hidden w-[var(--layout-match-controls-width)] shrink-0 flex-col items-center gap-0.5 lg:flex"
      data-region="match-row-controls"
    >
      <button
        type="button"
        className="flex size-[22px] cursor-default items-center justify-center border-0 bg-surface-panel p-0 text-text-muted opacity-90 rounded-sm"
        tabIndex={-1}
        aria-label={t(locale, "match.normal.pin")}
      >
        <IconPin className="h-3.5 w-3.5" stroke={1.75} aria-hidden />
      </button>
      <button
        type="button"
        className="flex size-[22px] cursor-default items-center justify-center border-0 bg-surface-panel p-0 text-text-muted opacity-90 rounded-sm"
        tabIndex={-1}
        aria-label={t(locale, "match.normal.favorite")}
      >
        <IconStar className="h-3.5 w-3.5 opacity-60" stroke={1.75} aria-hidden />
      </button>
    </div>
  );
}