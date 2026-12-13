"use client";

import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import liveMeta from "@/data/en/sports-menu-live-meta.json";

type LeftSidebarLiveMenuHeaderProps = {
  locale: Locale;
};

function StreamIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M2.67 1.33A2.67 2.67 0 0 0 0 4v8c0 1.47 1.2 2.67 2.67 2.67h10.66c1.48 0 2.67-1.2 2.67-2.67V4c0-1.47-1.2-2.67-2.67-2.67H2.67ZM6 11.46 12 8 6 4.54v6.92Z"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" aria-hidden>
      <path
        fill="currentColor"
        d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM1.5 8a6.47 6.47 0 0 0 .35 2.07h2.59A11.5 11.5 0 0 1 3.4 8c0-.7.07-1.39.2-2.07H1.85A6.47 6.47 0 0 0 1.5 8Zm2.74 3.57h2.47c.35 1.04.84 1.98 1.44 2.76A6.02 6.02 0 0 1 4.24 11.57ZM8 14.5c-.78 0-1.86-1.19-2.52-3.2h5.04C10.86 13.31 9.78 14.5 8 14.5Zm-2.89-4.43h5.78c.14-.7.22-1.4.22-2.07 0-.67-.08-1.37-.22-2.07H5.11A11.4 11.4 0 0 0 5 8c0 .7.04 1.4.11 2.07Zm5.78-4.43H5.11C5.76 3.69 6.84 2.5 8 2.5c1.16 0 2.24 1.19 2.89 3.14ZM4.16 4.93h2.47A14.2 14.2 0 0 0 5.2 7.69 14.2 14.2 0 0 0 6.63 4.93Zm5.24 0h2.47a6.02 6.02 0 0 1-1.44 2.76 12.8 12.8 0 0 0-1.03-2.76ZM11.8 8c0 .67-.07 1.37-.2 2.07h2.59c.23-.67.35-1.36.35-2.07 0-.71-.12-1.4-.35-2.07h-2.59c.13.7.2 1.4.2 2.07Zm.05 3.57h-2.47c-.35 1.04-.84 1.98-1.44 2.76a6.02 6.02 0 0 0 3.91-2.76Z"
      />
    </svg>
  );
}

const liveSubtabClass = cn(
  "inline-flex cursor-pointer items-center gap-1 rounded-sm border-0 bg-transparent",
  "p-1 px-0 text-sm font-semibold text-nav-mid",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
);

export function LeftSidebarLiveMenuHeader({
  locale,
}: LeftSidebarLiveMenuHeaderProps) {
  const { liveCoverage, setLiveCoverage } = useSportsNav();
  const { allCount, streamCount } = liveMeta;
  const streamTooltip = t(locale, "sidebar.normal.liveStreamOnly");

  return (
    <div
      className="flex shrink-0 items-center justify-between border-b border-border-list bg-champ-head px-3 py-1.5"
      data-region="left-sidebar-live-menu-header"
    >
      <ul className="m-0 flex list-none items-center gap-3 p-0">
        <li>
          <button
            type="button"
            className={cn(
              liveSubtabClass,
              liveCoverage === "all" && "text-nav-mid",
            )}
            onClick={() => setLiveCoverage("all")}
          >
            <span className="uppercase tracking-wide">{t(locale, "sidebar.normal.liveAll")}</span>
            <span>{allCount}</span>
          </button>
        </li>
        <li>
          <SbTooltip
            content={streamTooltip}
            side="top"
            align="center"
          >
            <button
              type="button"
              className={cn(
                liveSubtabClass,
                "text-nav-toggle-text font-normal hover:text-nav-mid",
                liveCoverage === "stream" && "font-semibold text-nav-mid",
              )}
              aria-label={streamTooltip}
              onClick={() => setLiveCoverage("stream")}
            >
              <StreamIcon />
              <span>{streamCount}</span>
            </button>
          </SbTooltip>
        </li>
      </ul>
      <button
        type="button"
        className="cursor-pointer border-0 bg-transparent p-1 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
        aria-label={t(locale, "sidebar.normal.liveRegions")}
      >
        <GlobeIcon />
      </button>
    </div>
  );
}