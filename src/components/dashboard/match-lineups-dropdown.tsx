"use client";

import type { RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconShirtFilled } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import { TeamFlagIcon } from "@/components/ui/team-flag-icon";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type MatchLineupsDropdownProps = {
  locale: Locale;
  homeName: string;
  awayName?: string;
  homeFlagSrc?: string;
  awayFlagSrc?: string;
  homeFlagToken: string;
  awayFlagToken: string;
  open: boolean;
  onToggle: () => void;
  dropdownRef: RefObject<HTMLDivElement | null>;
};

export function MatchLineupsDropdown({
  locale,
  homeName,
  awayName,
  homeFlagSrc,
  awayFlagSrc,
  homeFlagToken,
  awayFlagToken,
  open,
  onToggle,
  dropdownRef,
}: MatchLineupsDropdownProps) {
  return (
    <div ref={dropdownRef} className="relative">
      <SbTooltip
        content={t(locale, "match.normal.lineups")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.lineups")}
          onClick={onToggle}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 transition-colors",
            open
              ? "text-text-on-nav"
              : "text-text-on-nav/80 hover:text-text-on-nav",
          )}
        >
          <IconShirtFilled className="size-4" aria-hidden />
          {open ? (
            <IconChevronUp className="size-4" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-4" stroke={2} aria-hidden />
          )}
        </button>
      </SbTooltip>
      {open ? (
        <ToolbarDropdown
          placement="below"
          align="left"
          showArrow
          maxHeightRem={12}
          dataUi="lineups-dropdown"
          className="w-80 max-w-[calc(100vw-2rem)] p-2.5"
        >
          <div className="flex items-center justify-between gap-3 text-sm text-nav-mid">
            <span className="inline-flex min-w-0 items-center gap-1.5">
              {homeFlagSrc ? (
                <TeamFlagIcon src={homeFlagSrc} label={homeName} />
              ) : (
                <SidebarSportIcon
                  token={homeFlagToken}
                  className="size-4 shrink-0 text-nav-mid"
                />
              )}
              <span className="truncate">{homeName}</span>
            </span>
            {awayName ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <span className="truncate">{awayName}</span>
                {awayFlagSrc ? (
                  <TeamFlagIcon src={awayFlagSrc} label={awayName} />
                ) : (
                  <SidebarSportIcon
                    token={awayFlagToken}
                    className="size-4 shrink-0 text-nav-mid"
                  />
                )}
              </span>
            ) : null}
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
