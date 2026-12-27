"use client";

import type { RefObject } from "react";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import type { PrematchPeriodItem } from "@/types/sportbook";

type DrawerPeriod = "regular" | "quick" | "stats";

type EventMarketsPeriodMenuProps = {
  effectivePrematch: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  prematchPeriodLabel: string;
  prematchPeriodItems: PrematchPeriodItem[];
  onSelectPrematchPeriod: (label: string) => void;
  selectedPeriod: DrawerPeriod;
  activePeriodLabel: string;
  periodOptions: readonly { id: DrawerPeriod; label: string }[];
  onSelectDrawerPeriod: (id: DrawerPeriod) => void;
  menuRef: RefObject<HTMLDivElement | null>;
};

export function EventMarketsPeriodMenu({
  effectivePrematch,
  open,
  onToggleOpen,
  onClose,
  prematchPeriodLabel,
  prematchPeriodItems,
  onSelectPrematchPeriod,
  selectedPeriod,
  activePeriodLabel,
  periodOptions,
  onSelectDrawerPeriod,
  menuRef,
}: EventMarketsPeriodMenuProps) {
  return (
    <div ref={menuRef} className="relative flex h-full items-stretch">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={onToggleOpen}
        className="flex h-full min-w-[8.75rem] cursor-pointer items-center justify-between gap-2 whitespace-nowrap border-0 border-r border-white/15 bg-transparent pr-3 text-md font-normal text-text-on-nav"
      >
        <span>{effectivePrematch ? prematchPeriodLabel : activePeriodLabel}</span>
        {open ? (
          <IconChevronUp className="size-3.5 shrink-0" stroke={2} aria-hidden />
        ) : (
          <IconChevronDown className="size-3.5 shrink-0" stroke={2} aria-hidden />
        )}
      </button>
      {open ? (
        <ToolbarDropdown
          placement="below"
          maxHeightRem={effectivePrematch ? 16 : 12}
          align="left"
          showArrow={false}
          dataUi="period-selector-dropdown"
          className={cn("overflow-hidden p-0", effectivePrematch ? "w-52" : "w-44")}
        >
          <div
            role="listbox"
            aria-label={effectivePrematch ? prematchPeriodLabel : activePeriodLabel}
            className="flex flex-col"
          >
            {effectivePrematch
              ? prematchPeriodItems.map((opt) => {
                  const active = prematchPeriodLabel === opt.label;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onSelectPrematchPeriod(opt.label);
                        onClose();
                      }}
                      className={cn(
                        "h-control w-full cursor-pointer truncate border-0 border-b border-border-list px-3 text-left text-md font-normal transition-colors last:border-b-0",
                        active
                          ? "bg-sidebar-row-active text-nav-mid"
                          : "bg-white text-nav-mid hover:bg-champ-head",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })
              : periodOptions.map((opt) => {
                  const active = selectedPeriod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        onSelectDrawerPeriod(opt.id);
                        onClose();
                      }}
                      className={cn(
                        "h-control w-full cursor-pointer border-0 border-b border-border-list px-3 text-left text-md font-normal transition-colors last:border-b-0",
                        active
                          ? "bg-sidebar-row-active text-nav-mid"
                          : "bg-white text-nav-mid hover:bg-champ-head",
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
