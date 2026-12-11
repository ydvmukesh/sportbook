import Image from "next/image";
import type { Locale } from "@/types/sportbook";
import { t } from "@/lib/i18n";

type EventRowControlsProps = {
  locale: Locale;
};

/** P5.5 — reference dashboard-game pin + favorite controls (mock). */
export function EventRowControls({ locale }: EventRowControlsProps) {
  return (
    <div
      className="hidden w-[var(--sb-layout-match-controls-width)] shrink-0 flex-col items-center gap-0.5 lg:flex"
      data-sb-region="match-row-controls"
    >
      <button
        type="button"
        className="flex size-[22px] cursor-default items-center justify-center border-0 bg-sb-surface-panel p-0 opacity-90 rounded-sb-sm"
        tabIndex={-1}
        aria-label={t(locale, "match.pin")}
      >
        <Image
          src="/assets/ui/match-icon-pin.svg"
          alt=""
          width={14}
          height={13}
          aria-hidden
        />
      </button>
      <button
        type="button"
        className="flex size-[22px] cursor-default items-center justify-center border-0 bg-sb-surface-panel p-0 opacity-90 rounded-sb-sm"
        tabIndex={-1}
        aria-label={t(locale, "match.favorite")}
      >
        <Image
          src="/assets/ui/match-icon-favorite.svg"
          alt=""
          width={14}
          height={13}
          className="opacity-45"
          aria-hidden
        />
      </button>
    </div>
  );
}