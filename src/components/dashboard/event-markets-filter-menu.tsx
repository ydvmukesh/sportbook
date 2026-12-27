"use client";

import { useState, type RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconMenu2 } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SearchableToolbarDropdown } from "@/components/ui/searchable-toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, PrematchFilterCategory } from "@/types/sportbook";

type EventMarketsFilterMenuProps = {
  locale: Locale;
  open: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  categories: PrematchFilterCategory[];
  onSelectCoreTab: (tab: "all" | "popular" | "total") => void;
  menuRef: RefObject<HTMLDivElement | null>;
};

export function EventMarketsFilterMenu({
  locale,
  open,
  onToggleOpen,
  onClose,
  categories,
  onSelectCoreTab,
  menuRef,
}: EventMarketsFilterMenuProps) {
  const [filterMenuQuery, setFilterMenuQuery] = useState("");
  const [selectedFilterCategory, setSelectedFilterCategory] = useState("all");

  return (
    <div ref={menuRef} className="relative flex items-center self-center">
      <SbTooltip
        content={t(locale, "match.normal.filterMarkets")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.filterMarkets")}
          onClick={onToggleOpen}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
            open
              ? "bg-champ-head text-nav-mid"
              : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
          )}
        >
          <IconMenu2 className="size-5" stroke={1.75} aria-hidden />
          {open ? (
            <IconChevronUp className="size-4 shrink-0" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-4 shrink-0" stroke={2} aria-hidden />
          )}
        </button>
      </SbTooltip>
      {open ? (
        <SearchableToolbarDropdown
          placement="below"
          scrollHeightMode="static"
          staticHeightRem={19}
          align="left"
          showArrow
          dataUi="prematch-filter-markets-dropdown"
          className="w-56"
          searchValue={filterMenuQuery}
          onSearchChange={setFilterMenuQuery}
          searchPlaceholder={t(locale, "match.normal.search")}
        >
          <div className="flex flex-col">
            {categories
              .filter((cat) =>
                cat.label.toLowerCase().includes(filterMenuQuery.trim().toLowerCase()),
              )
              .map((cat) => {
                const active = selectedFilterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedFilterCategory(cat.id);
                      if (
                        cat.id === "all" ||
                        cat.id === "popular" ||
                        cat.id === "total"
                      ) {
                        onSelectCoreTab(cat.id);
                      }
                      onClose();
                    }}
                    className={cn(
                      "flex h-control w-full cursor-pointer items-center justify-between border-0 border-b border-border-list px-3 text-sm transition-colors last:border-b-0",
                      active
                        ? "bg-sidebar-row-active text-nav-mid"
                        : "bg-white text-nav-mid hover:bg-champ-head",
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span>{cat.label}</span>
                      {cat.badge ? (
                        <span className="rounded bg-accent-cta px-1.5 py-0.5 text-2xs font-bold leading-none uppercase text-text-on-nav">
                          {cat.badge}
                        </span>
                      ) : null}
                    </span>
                    <span className="tabular-nums text-text-muted">{cat.count}</span>
                  </button>
                );
              })}
          </div>
        </SearchableToolbarDropdown>
      ) : null}
    </div>
  );
}
