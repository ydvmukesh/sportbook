"use client";

import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsUp,
  IconFilterFilled,
  IconWorld,
} from "@tabler/icons-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type LeftSidebarSportsMenuHeaderProps = {
  locale: Locale;
};

type TimeFilterOption = {
  id: string;
  labelKey: string;
  children?: { id: string; labelKey: string }[];
};

const TIME_FILTER_TREE: TimeFilterOption[] = [
  { id: "all", labelKey: "sidebar.normal.sportsTimeAll" },
  {
    id: "hourly",
    labelKey: "sidebar.normal.sportsTimeHourly",
    children: [
      { id: "next-1h", labelKey: "sidebar.normal.sportsTimeNext1h" },
      { id: "next-2h", labelKey: "sidebar.normal.sportsTimeNext2h" },
      { id: "next-3h", labelKey: "sidebar.normal.sportsTimeNext3h" },
      { id: "next-6h", labelKey: "sidebar.normal.sportsTimeNext6h" },
      { id: "next-12h", labelKey: "sidebar.normal.sportsTimeNext12h" },
      { id: "next-24h", labelKey: "sidebar.normal.sportsTimeNext24h" },
    ],
  },
  {
    id: "daily",
    labelKey: "sidebar.normal.sportsTimeDaily",
    children: [
      { id: "today", labelKey: "sidebar.normal.sportsTimeToday" },
      { id: "tomorrow", labelKey: "sidebar.normal.sportsTimeTomorrow" },
    ],
  },
  {
    id: "period",
    labelKey: "sidebar.normal.sportsTimePeriod",
    children: [
      { id: "this-week", labelKey: "sidebar.normal.sportsTimeThisWeek" },
      { id: "this-month", labelKey: "sidebar.normal.sportsTimeThisMonth" },
    ],
  },
];

type MenuCoords = { top: number; left: number; width: number };

function SportsTimeFilterDropdown({ locale }: { locale: Locale }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [selectedLabelKey, setSelectedLabelKey] = useState(
    "sidebar.normal.sportsTimeAll",
  );

  useLayoutEffect(() => {
    if (!open) return;
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setCoords({
        top: rect.bottom + 4,
        left: rect.left,
        width: rect.width,
      });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
        setActiveGroupId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setActiveGroupId(null);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const activeGroup = TIME_FILTER_TREE.find(
    (item) => item.id === activeGroupId && item.children?.length,
  );

  const menuPortal =
    open && coords && typeof document !== "undefined"
      ? createPortal(
          <div
            ref={menuRef}
            role="menu"
            data-ui="sports-time-dropdown"
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
            }}
            className="fixed z-[55] rounded-lg border border-dropdown-row-border bg-surface-main shadow-md"
          >
            <ul className="m-0 list-none divide-y divide-dropdown-row-border p-0">
              {TIME_FILTER_TREE.map((item) => {
                const hasChildren = Boolean(item.children?.length);
                const isGroupOpen = activeGroupId === item.id;
                return (
                  <li
                    key={item.id}
                    className="relative"
                    onMouseEnter={() =>
                      setActiveGroupId(hasChildren ? item.id : null)
                    }
                  >
                    <button
                      type="button"
                      role="menuitem"
                      aria-haspopup={hasChildren ? "menu" : undefined}
                      aria-expanded={hasChildren ? isGroupOpen : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 border-0 px-3 py-2 text-left text-md text-nav-mid",
                        isGroupOpen
                          ? "bg-sidebar-row-active"
                          : "bg-surface-main hover:bg-sidebar-row-active",
                        "first:rounded-t-lg last:rounded-b-lg",
                      )}
                      onClick={() => {
                        if (hasChildren) {
                          setActiveGroupId((prev) =>
                            prev === item.id ? null : item.id,
                          );
                        } else {
                          setSelectedLabelKey(item.labelKey);
                          setOpen(false);
                          setActiveGroupId(null);
                        }
                      }}
                    >
                      <span className="truncate">{t(locale, item.labelKey)}</span>
                      {hasChildren ? (
                        isGroupOpen ? (
                          <IconChevronLeft
                            className="size-4 shrink-0"
                            stroke={2}
                            aria-hidden
                          />
                        ) : (
                          <IconChevronRight
                            className="size-4 shrink-0"
                            stroke={2}
                            aria-hidden
                          />
                        )
                      ) : null}
                    </button>
                    {hasChildren && isGroupOpen && activeGroup?.children ? (
                      <ul
                        role="menu"
                        data-ui="sports-time-submenu"
                        className="absolute top-0 left-full z-[60] m-0 w-52 list-none divide-y divide-dropdown-row-border overflow-hidden rounded-lg border border-dropdown-row-border bg-surface-main p-0 shadow-md"
                      >
                        {activeGroup.children.map((sub) => (
                          <li key={sub.id}>
                            <button
                              type="button"
                              role="menuitem"
                              className="flex w-full cursor-pointer items-center border-0 bg-surface-main px-3 py-2 text-left text-md text-nav-mid hover:bg-sidebar-row-active"
                              onClick={() => {
                                setSelectedLabelKey(sub.labelKey);
                                setOpen(false);
                                setActiveGroupId(null);
                              }}
                            >
                              <span className="truncate">
                                {t(locale, sub.labelKey)}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t(locale, "sidebar.normal.sportsTimeFilter")}
        onClick={() => {
          setOpen((prev) => !prev);
          setActiveGroupId(null);
        }}
        className={cn(
          "flex h-control min-h-control w-full cursor-pointer items-center gap-2 rounded-lg",
          "border border-dropdown-row-border bg-surface-main px-2.5 text-left text-md text-nav-mid",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nav-mid",
        )}
      >
        <IconFilterFilled
          className="size-4 shrink-0 text-nav-mid"
          aria-hidden
        />
        <span className="min-w-0 flex-1 truncate">
          {t(locale, selectedLabelKey)}
        </span>
        <IconChevronDown
          className={cn(
            "size-4 shrink-0 transition-transform",
            open && "rotate-180",
          )}
          stroke={2}
          aria-hidden
        />
      </button>
      {menuPortal}
    </div>
  );
}

/** P8.28 / P8.29 — SPORTS tab header (cascading time filter dropdown + events count + collapse/regions). */
export function LeftSidebarSportsMenuHeader({
  locale,
}: LeftSidebarSportsMenuHeaderProps) {
  const { hasExpandedRows, triggerCollapseAll } = useSportsNav();

  return (
    <div
      data-region="left-sidebar-sports-menu-header"
      className="flex shrink-0 flex-col"
    >
      <div className="bg-sidebar-surface p-2">
        <SportsTimeFilterDropdown locale={locale} />
      </div>
      <div className="flex items-center justify-between border-b border-border-list bg-champ-head px-3 py-1.5">
        <span className="text-md font-normal">
          <span className="text-nav-mid">8424</span>{" "}
          <span className="text-text-primary">
            {t(locale, "sidebar.normal.sportsEventsLabel")}
          </span>
        </span>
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
                <IconChevronsUp
                  className="h-4 w-4 shrink-0"
                  stroke={1.75}
                  aria-hidden
                />
              </button>
            </SbTooltip>
          ) : null}
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-1 text-nav-mid hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nav-mid"
            aria-label={t(locale, "sidebar.normal.liveRegions")}
          >
            <IconWorld className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
