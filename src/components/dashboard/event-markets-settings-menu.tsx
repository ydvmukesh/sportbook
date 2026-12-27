"use client";

import { useState, type RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconSettings } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventMarketsSettingsMenuProps = {
  locale: Locale;
  open: boolean;
  columns: 1 | 2;
  onToggleOpen: (syncDraft: () => void) => void;
  onSaveColumns: (columns: 1 | 2) => void;
  menuRef: RefObject<HTMLDivElement | null>;
};

export function EventMarketsSettingsMenu({
  locale,
  open,
  columns,
  onToggleOpen,
  onSaveColumns,
  menuRef,
}: EventMarketsSettingsMenuProps) {
  const [draftColumns, setDraftColumns] = useState<1 | 2>(columns);

  return (
    <div ref={menuRef} className="relative">
      <SbTooltip
        content={t(locale, "match.normal.marketSettings")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.marketSettings")}
          onClick={() => onToggleOpen(() => setDraftColumns(columns))}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
            open
              ? "bg-champ-head text-nav-mid"
              : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
          )}
        >
          <IconSettings className="size-4" stroke={1.75} aria-hidden />
          {open ? (
            <IconChevronUp className="size-4 shrink-0" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-4 shrink-0" stroke={2} aria-hidden />
          )}
        </button>
      </SbTooltip>
      {open ? (
        <ToolbarDropdown
          placement="below"
          maxHeightRem={12}
          align="right"
          showArrow
          dataUi="market-settings-dropdown"
          className="p-2.5"
        >
          <div className="flex flex-col gap-2">
            <span className="text-sm font-normal uppercase text-nav-mid">
              {t(locale, "match.normal.numberOfColumns")}
            </span>
            <div className="grid grid-cols-2 overflow-hidden rounded-md border border-border-list">
              {(
                [
                  { value: 1 as const, label: t(locale, "match.normal.columnsOne") },
                  { value: 2 as const, label: t(locale, "match.normal.columnsTwo") },
                ]
              ).map((opt) => {
                const active = draftColumns === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDraftColumns(opt.value)}
                    className={cn(
                      "h-control cursor-pointer border-0 text-md font-medium transition-colors",
                      active
                        ? "bg-nav-mid text-text-on-nav"
                        : "bg-sidebar-row-active text-nav-mid hover:bg-champ-head",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onSaveColumns(draftColumns)}
              className="h-control w-full cursor-pointer rounded-md border-0 bg-accent-cta text-md font-medium uppercase text-text-on-nav transition-colors hover:bg-registration-submit-hover"
            >
              {t(locale, "common.normal.save")}
            </button>
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
