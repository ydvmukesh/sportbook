"use client";

import { useState } from "react";
import { IconPinFilled, IconStar, IconStarFilled } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventRowControlsProps = {
  locale: Locale;
  pinned?: boolean;
  onTogglePin?: () => void;
};

/** P5.5 — reference dashboard-game pin + favorite controls. */
export function EventRowControls({
  locale,
  pinned: controlledPinned,
  onTogglePin,
}: EventRowControlsProps) {
  const [uncontrolledPinned, setUncontrolledPinned] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const pinned = controlledPinned ?? uncontrolledPinned;
  const pinLabel = t(locale, "match.normal.pin");
  const favoriteLabel = t(locale, "match.normal.favorite");

  const handlePinClick = () => {
    if (onTogglePin) {
      onTogglePin();
    } else {
      setUncontrolledPinned((prev) => !prev);
    }
  };

  return (
    <div
      className="hidden w-[var(--layout-match-controls-width)] shrink-0 flex-col items-center gap-1.5 border-r border-border-list pr-2 lg:flex"
      data-region="match-row-controls"
    >
      <SbTooltip content={pinLabel}>
        <button
          type="button"
          onClick={handlePinClick}
          aria-pressed={pinned}
          aria-label={pinLabel}
          className={cn(
            "flex size-5 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 transition-colors",
            pinned
              ? "text-nav-mid"
              : "text-sidebar-subrow-hover hover:text-nav-mid",
          )}
        >
          <IconPinFilled
            className={cn(
              "size-4.5 transition-transform",
              pinned ? "-rotate-90" : "rotate-0",
            )}
            aria-hidden
          />
        </button>
      </SbTooltip>
      <SbTooltip content={favoriteLabel}>
        <button
          type="button"
          onClick={() => setFavorited((prev) => !prev)}
          aria-pressed={favorited}
          aria-label={favoriteLabel}
          className="flex size-5 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0 text-accent-cta transition-transform hover:scale-105"
        >
          {favorited ? (
            <IconStarFilled className="size-3.5" aria-hidden />
          ) : (
            <IconStar className="size-3.5" stroke={1.75} aria-hidden />
          )}
        </button>
      </SbTooltip>
    </div>
  );
}