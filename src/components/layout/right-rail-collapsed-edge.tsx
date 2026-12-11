"use client";

import { useRightRail } from "@/components/layout/right-rail-provider";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type RightRailCollapsedEdgeProps = {
  locale: Locale;
};

const edgeStripBase = cn(
  "relative flex flex-1 cursor-pointer items-center justify-center rounded-sb-sm border-0",
  "p-sb-1 px-0.5 text-sb-2xs font-semibold leading-[1.2] tracking-wide uppercase",
  "[writing-mode:vertical-rl] rotate-180",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-text-on-nav",
);

/** P4.2 — vertical REGISTRATION / Bet slip strips @ collapsed desktop right rail. */
export function RightRailCollapsedEdge({ locale }: RightRailCollapsedEdgeProps) {
  const { expand } = useRightRail();
  const { selections } = useBetSlip();

  return (
    <div
      data-sb-region="right-rail-collapsed-edge"
      className="flex min-h-0 flex-1 flex-col gap-sb-1"
    >
      <button
        type="button"
        className={cn(
          edgeStripBase,
          "min-h-28 shrink basis-auto text-white bg-sb-accent-cta hover:bg-sb-accent-cta-hover",
        )}
        onClick={() => expand()}
      >
        {t(locale, "shell.registration")}
      </button>
      <button
        type="button"
        aria-label={t(locale, "mobile.openBetSlip")}
        className={cn(
          edgeStripBase,
          "min-h-20 text-sb-text-on-nav bg-sb-nav-control hover:bg-sb-nav-mid hover:brightness-[1.08]",
        )}
        onClick={() => expand()}
      >
        {t(locale, "shell.betSlip")}
        {selections.length > 0 ? (
          <span
            className="pointer-events-none absolute top-1 right-0.5 rounded-sb-full bg-sb-live px-1 text-[9px] leading-[1.3] text-white [writing-mode:horizontal-tb] rotate-180"
            aria-hidden
          >
            {selections.length}
          </span>
        ) : null}
      </button>
    </div>
  );
}