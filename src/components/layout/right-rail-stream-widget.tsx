"use client";

import { useState } from "react";
import {
  IconArrowBackUp,
  IconArrowsMove,
  IconBrandAndroid,
  IconBrandApple,
  IconBrandWindows,
  IconX,
} from "@tabler/icons-react";
import { StreamLoadingWave } from "@/components/ui/stream-loading-wave";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import type { RightRailStreamItem } from "./right-rail-provider";

type RightRailStreamWidgetProps = {
  locale: Locale;
  stream: RightRailStreamItem;
  onClose: (id: string) => void;
  isLoading?: boolean;
};

export function RightRailStreamWidget({
  locale,
  stream,
  onClose,
  isLoading = false,
}: RightRailStreamWidgetProps) {
  const [titleHovered, setTitleHovered] = useState(false);
  const isComplete = stream.status === "complete";
  const showLoading = isLoading || stream.status === "loading";

  return (
    <section
      data-region="right-rail-stream-widget"
      aria-label={t(locale, "match.normal.stream")}
      onMouseEnter={() => setTitleHovered(true)}
      onMouseLeave={() => setTitleHovered(false)}
      className="overflow-hidden rounded-lg bg-nav-mid text-text-on-nav"
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1.5">
        <a
          href={stream.href}
          onClick={(e) => e.preventDefault()}
          onFocus={() => setTitleHovered(true)}
          onBlur={() => setTitleHovered(false)}
          className={cn(
            "truncate text-md font-medium text-text-on-nav",
            titleHovered || isComplete ? "underline" : "no-underline",
          )}
        >
          {t(
            locale,
            titleHovered || isComplete
              ? "match.normal.streamGoToMatch"
              : "match.normal.streamLiveTitle",
          )}
        </a>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            title={t(locale, "match.normal.streamMoveWindow")}
            aria-label={t(locale, "match.normal.streamMoveWindow")}
            className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav/90 hover:text-text-on-nav"
          >
            <IconArrowsMove className="size-3.5" stroke={2} aria-hidden />
          </button>
          <button
            type="button"
            title={t(locale, "match.normal.streamReturnWindow")}
            aria-label={t(locale, "match.normal.streamReturnWindow")}
            className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav/90 hover:text-text-on-nav"
          >
            <IconArrowBackUp className="size-3.5" stroke={2} aria-hidden />
          </button>
          <button
            type="button"
            title={t(locale, "match.normal.streamClose")}
            aria-label={t(locale, "match.normal.streamClose")}
            onClick={() => onClose(stream.id)}
            className="inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-text-on-nav/90 hover:text-text-on-nav"
          >
            <IconX className="size-4" stroke={2} aria-hidden />
          </button>
        </div>
      </div>

      <div className="mx-0.5 flex min-h-[9rem] flex-col items-center justify-center gap-2.5 bg-[radial-gradient(50%_50%,var(--color-text-primary)_0,var(--color-stream-outer)_100%)] px-3 py-4 text-center">
        {showLoading ? (
          <StreamLoadingWave />
        ) : isComplete ? (
          <p className="m-0 text-base font-normal text-text-on-nav">
            {t(locale, "match.normal.streamComplete")}
          </p>
        ) : (
          <>
            <p className="m-0 text-sm font-medium text-text-on-nav">
              {t(locale, "match.normal.streamLoginPrompt")}
            </p>
            <button
              type="button"
              className="cursor-pointer rounded border-0 bg-accent-cta px-4 py-1.5 text-sm font-semibold text-text-on-nav uppercase transition-colors hover:bg-accent-cta-hover"
            >
              {t(locale, "match.normal.streamLoginButton")}
            </button>
          </>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 px-2 py-1.5">
        <IconBrandAndroid className="size-3.5 text-text-on-nav" aria-hidden />
        <IconBrandApple className="size-3.5 text-text-on-nav" aria-hidden />
        <IconBrandWindows className="size-3.5 text-text-on-nav" aria-hidden />
      </div>
    </section>
  );
}
