"use client";

import {
  IconAward,
  IconBroadcast,
  IconChartBar,
  IconClipboardCheck,
  IconStarFilled,
  IconThumbUpFilled,
} from "@tabler/icons-react";
import Link from "next/link";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useLeftSidebar } from "@/components/layout/shell/left-sidebar-provider";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { buildLocalePath } from "@/lib/locale";
import type { Locale, SportsMenuFeed, SportsMenuLiveMeta } from "@/types/sportbook";

type LeftSidebarCollapsedRailProps = {
  locale: Locale;
  menu: SportsMenuFeed;
  liveMeta: SportsMenuLiveMeta;
};

const deckIconButtonClass = cn(
  "flex min-h-8 w-full cursor-pointer items-center justify-center rounded-lg border-0",
  "bg-sidebar-deck-row text-text-on-nav hover:bg-primary-emphasis",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

/** P8.21 — 32px collapsed left-sidebar icon rail (deck shortcuts + live + sports + statistics/results). */
export function LeftSidebarCollapsedRail({
  locale,
  menu,
  liveMeta,
}: LeftSidebarCollapsedRailProps) {
  const { toggleCollapsed } = useLeftSidebar();
  const { menuMode, setMenuMode, selectedSportId, setSelectedSportId } =
    useSportsNav();

  const deckItems = [
    {
      id: "favorites",
      label: t(locale, "sidebar.normal.favoriteMatches"),
      icon: <IconStarFilled className="size-4.5 shrink-0" aria-hidden />,
    },
    {
      id: "recommended",
      label: t(locale, "sidebar.normal.recommended"),
      icon: <IconThumbUpFilled className="size-4.5 shrink-0" aria-hidden />,
    },
    {
      id: "top-competitions",
      label: t(locale, "sidebar.normal.topCompetitions"),
      icon: <IconAward className="size-4.5 shrink-0" stroke={1.75} aria-hidden />,
    },
  ];

  const railSports = [
    ...menu.top,
    ...menu.categoriesAz,
    ...menu.play1x,
    ...menu.additionalSections.flatMap((section) => section.items),
  ];

  const bottomLinks = [
    {
      id: "statistics",
      href: buildLocalePath(locale, "statistic"),
      label: t(locale, "sidebar.normal.sportMenuStatistics"),
      icon: <IconChartBar className="size-4.5 shrink-0" stroke={1.75} aria-hidden />,
    },
    {
      id: "results",
      href: buildLocalePath(locale, "results"),
      label: t(locale, "sidebar.normal.sportMenuResults"),
      icon: (
        <IconClipboardCheck
          className="size-4.5 shrink-0"
          stroke={1.75}
          aria-hidden
        />
      ),
    },
  ];

  return (
    <div
      data-region="left-sidebar-collapsed-rail"
      className="flex min-h-0 flex-1 flex-col gap-1.5"
    >
      <div className="flex shrink-0 flex-col gap-0.5">
        {deckItems.map((item) => (
          <SbTooltip key={item.id} content={item.label} side="auto" align="start">
            <button
              type="button"
              aria-label={item.label}
              className={deckIconButtonClass}
              onClick={() => toggleCollapsed()}
            >
              {item.icon}
            </button>
          </SbTooltip>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg">
        <SbTooltip
          content={t(locale, "sidebar.normal.liveTabTooltip")}
          side="auto"
          align="start"
        >
          <button
            type="button"
            aria-label={t(locale, "nav.normal.live")}
            aria-pressed={menuMode === "live"}
            className={cn(
              "flex min-h-8 w-full shrink-0 cursor-pointer items-center justify-center border-0",
              "bg-nav-toggle-bg hover:bg-primary-emphasis",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-text-on-nav",
            )}
            onClick={() => setMenuMode(menuMode === "live" ? "sports" : "live")}
          >
            <IconBroadcast
              className={cn(
                "size-4 shrink-0",
                menuMode === "live"
                  ? "text-accent-cta"
                  : "text-nav-toggle-text",
              )}
              stroke={1.75}
              aria-hidden
            />
          </button>
        </SbTooltip>

        <div
          data-ui="collapsed-live-count"
          className="flex min-h-8 w-full shrink-0 items-center justify-center border-b border-border-list bg-champ-head text-sm font-semibold text-nav-mid"
        >
          {liveMeta.allCount}
        </div>

        <ul className="m-0 flex list-none flex-col p-0">
          {railSports.map((item) => {
            const label = t(locale, item.labelKey);
            const selected = selectedSportId === item.id;
            return (
              <li key={item.id} className="shrink-0">
                <SbTooltip content={label} side="auto" align="start">
                  <button
                    type="button"
                    aria-label={label}
                    aria-current={selected ? "page" : undefined}
                    data-sport-id={item.id}
                    className={cn(
                      "flex min-h-8 w-full cursor-pointer items-center justify-center border-0 border-b border-border-list",
                      selected
                        ? "bg-sidebar-row-active"
                        : "bg-sidebar-surface hover:bg-sidebar-row-active",
                      "text-text-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
                    )}
                    onClick={() => setSelectedSportId(item.id)}
                  >
                    <SidebarSportIcon
                      token={item.iconToken}
                      className="size-4.5 shrink-0"
                    />
                  </button>
                </SbTooltip>
              </li>
            );
          })}
        </ul>

        <div
          data-ui="collapsed-sports-menu-bottom-actions"
          className="flex shrink-0 flex-col border-t border-border-list bg-sidebar-menu-section-band"
        >
          {bottomLinks.map((link) => (
            <SbTooltip key={link.id} content={link.label} side="auto" align="start">
              <Link
                href={link.href}
                aria-label={link.label}
                className={cn(
                  "flex min-h-8 w-full items-center justify-center border-b border-border-list last:border-b-0",
                  "text-nav-mid hover:bg-sidebar-row-active",
                  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-nav-mid",
                )}
              >
                {link.icon}
              </Link>
            </SbTooltip>
          ))}
        </div>
      </div>
    </div>
  );
}
