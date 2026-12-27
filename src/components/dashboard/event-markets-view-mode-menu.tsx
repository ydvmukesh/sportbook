"use client";

import type { RefObject } from "react";
import {
  IconChevronDown,
  IconChevronUp,
  IconInfoCircleFilled,
  IconLayoutGrid,
  IconTool,
  IconUserCheck,
} from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { PersistedDrawerViewMode } from "@/lib/markets-drawer-storage";
import type { Locale } from "@/types/sportbook";

type EventMarketsViewModeMenuProps = {
  locale: Locale;
  viewMode: PersistedDrawerViewMode;
  showLabel: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onSelectMode: (mode: PersistedDrawerViewMode) => void;
  menuRef: RefObject<HTMLDivElement | null>;
};

export function EventMarketsViewModeMenu({
  locale,
  viewMode,
  showLabel,
  open,
  onToggleOpen,
  onSelectMode,
  menuRef,
}: EventMarketsViewModeMenuProps) {
  return (
    <div
      ref={menuRef}
      className="relative flex items-center gap-1.5 border-r border-white/15 px-3"
    >
      {showLabel ? (
        <span className="hidden whitespace-nowrap text-md font-normal text-text-on-nav/80 sm:inline">
          {viewMode === "builder"
            ? t(locale, "match.normal.betBuilder")
            : viewMode === "players"
              ? t(locale, "match.normal.bettingOnPlayers")
              : t(locale, "match.normal.listOfMarkets")}
        </span>
      ) : null}
      <button
        type="button"
        aria-expanded={open}
        aria-label={t(locale, "match.normal.listOfMarkets")}
        onClick={onToggleOpen}
        className={cn(
          "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
          open
            ? "bg-champ-head text-nav-mid"
            : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
        )}
      >
        {viewMode === "builder" ? (
          <IconTool className="size-4" stroke={1.75} aria-hidden />
        ) : viewMode === "players" ? (
          <IconUserCheck className="size-4" stroke={1.75} aria-hidden />
        ) : (
          <IconLayoutGrid className="size-4" stroke={1.75} aria-hidden />
        )}
        {open ? (
          <IconChevronUp className="size-4 shrink-0" stroke={2} aria-hidden />
        ) : (
          <IconChevronDown className="size-4 shrink-0" stroke={2} aria-hidden />
        )}
      </button>
      <SbTooltip
        content={
          viewMode === "builder"
            ? t(locale, "match.normal.betBuilderInfo")
            : viewMode === "players"
              ? t(locale, "match.normal.bettingOnPlayersInfo")
              : t(locale, "match.normal.generalBetsInfo")
        }
        side="top"
      >
        <span className="inline-flex cursor-default text-text-on-nav/80 hover:text-text-on-nav">
          <IconInfoCircleFilled className="size-4" aria-hidden />
        </span>
      </SbTooltip>
      {open ? (
        <ToolbarDropdown
          placement="below"
          maxHeightRem={10}
          align="center"
          showArrow
          dataUi="prematch-view-mode-dropdown"
          className="w-48 overflow-hidden p-0"
        >
          <div className="flex flex-col">
            {(
              [
                {
                  id: "list" as const,
                  label: t(locale, "match.normal.listOfMarkets"),
                  Icon: IconLayoutGrid,
                },
                {
                  id: "builder" as const,
                  label: t(locale, "match.normal.betBuilder"),
                  Icon: IconTool,
                },
                {
                  id: "players" as const,
                  label: t(locale, "match.normal.bettingOnPlayers"),
                  Icon: IconUserCheck,
                },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectMode(id)}
                className={cn(
                  "flex h-control w-full cursor-pointer items-center gap-2 border-0 border-b border-border-list px-3 text-left text-md transition-colors last:border-b-0",
                  viewMode === id
                    ? "bg-sidebar-row-active text-nav-mid"
                    : "bg-white text-nav-mid hover:bg-champ-head",
                )}
              >
                <Icon className="size-4 shrink-0" stroke={1.75} aria-hidden />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
