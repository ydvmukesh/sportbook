"use client";

import { useState, type RefObject } from "react";
import { IconChevronDown, IconChevronUp, IconMenu2, IconSearch } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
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
        <ToolbarDropdown
          placement="below"
          maxHeightRem={19}
          align="left"
          showArrow
          dataUi="prematch-filter-markets-dropdown"
          className="w-56 overflow-hidden p-0"
        >
          <div className="flex flex-col">
            <div className="flex items-center gap-2 border-b border-border-list bg-sidebar-menu-section-band px-2.5 py-2">
              <input
                type="text"
                value={filterMenuQuery}
                onChange={(e) => setFilterMenuQuery(e.target.value)}
                placeholder={t(locale, "match.normal.search")}
                className="w-full border-0 bg-transparent text-sm text-nav-mid placeholder:text-text-muted focus:outline-none"
              />
              <IconSearch className="size-4 shrink-0 text-nav-mid" stroke={2} aria-hidden />
            </div>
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
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
