"use client";

import { IconBrandYoutube, IconChevronsUp, IconWorld } from "@tabler/icons-react";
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
  return <IconBrandYoutube className="size-4 shrink-0" stroke={1.75} aria-hidden />;
}

function CollapseAllIcon() {
  return <IconChevronsUp className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
}

function GlobeIcon() {
  return <IconWorld className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
}

const liveSubtabClass = cn(
  "inline-flex cursor-pointer items-center gap-1 rounded-sm border-0 bg-transparent",
  "p-1 px-0 text-sm font-semibold text-nav-mid",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid",
);

export function LeftSidebarLiveMenuHeader({
  locale,
}: LeftSidebarLiveMenuHeaderProps) {
  const { liveCoverage, setLiveCoverage, hasExpandedRows, triggerCollapseAll } =
    useSportsNav();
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
              liveCoverage === "all"
                ? "font-semibold text-nav-mid"
                : "font-normal text-text-muted hover:text-nav-mid",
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
                "text-text-muted font-normal hover:text-nav-mid",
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
      <div className="flex items-center gap-1.5">
        {hasExpandedRows ? (
          <SbTooltip
            content={t(locale, "sidebar.normal.collapseAll")}
            side="top"
            align="end"
          >
            <button
              type="button"
              className="cursor-pointer border-0 bg-transparent p-1 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
              aria-label={t(locale, "sidebar.normal.collapseAll")}
              onClick={triggerCollapseAll}
            >
              <CollapseAllIcon />
            </button>
          </SbTooltip>
        ) : null}
        <button
          type="button"
          className="cursor-pointer border-0 bg-transparent p-1 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
          aria-label={t(locale, "sidebar.normal.liveRegions")}
        >
          <GlobeIcon />
        </button>
      </div>
    </div>
  );
}