"use client";

import {
  IconCalendar,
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
import { SbCalendar } from "@/components/ui/sb-calendar";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import { addVerticalScrollListener } from "@/lib/desktop-scroll-parent";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { getViewportSafeTop } from "@/lib/viewport-bounds";
import type { Locale } from "@/types/sportbook";

type LeftSidebarSportsMenuHeaderProps = {
  locale: Locale;
  sportsEventsCount: number;
};

type TimeFilterOption = {
  id: string;
  labelKey: string;
  children?: { id: string; labelKey: string }[];
  hasCustomPanel?: boolean;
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
    hasCustomPanel: true,
  },
];

function formatDisplayDate(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

function formatTriggerDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const y = date.getFullYear();
  return `${m}/${d}/${y}`;
}

function parseDisplayDate(val: string): Date | undefined {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(val.trim());
  if (!m) return undefined;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const d = new Date(year, month - 1, day);
  if (
    Number.isNaN(d.getTime()) ||
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return undefined;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today ? undefined : d;
}

function PeriodDateInput({
  inputRef,
  placeholder,
  value,
  active,
  onFocusOpen,
  onChange,
  ariaLabel,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  placeholder: string;
  value: string;
  active: boolean;
  onFocusOpen: () => void;
  onChange: (val: string) => void;
  ariaLabel: string;
}) {
  return (
    <div
      className={cn(
        "flex h-control min-h-control items-center gap-1 rounded-lg border bg-surface-main px-2.5",
        active ? "border-nav-mid ring-1 ring-nav-mid/30" : "border-nav-mid/50",
      )}
      onClick={() => {
        inputRef.current?.focus();
        onFocusOpen();
      }}
    >
      <input
        ref={inputRef}
        type="text"
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onFocus={onFocusOpen}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-nav-mid placeholder:text-text-muted focus:outline-none"
      />
      <IconCalendar
        className="size-4 shrink-0 cursor-pointer text-nav-mid"
        stroke={1.75}
        aria-hidden
      />
    </div>
  );
}

type MenuCoords = { top: number; left: number; width: number };
type CalendarCoords = { top: number; left: number };

function SportsTimeFilterDropdown({ locale }: { locale: Locale }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const periodPanelRef = useRef<HTMLDivElement>(null);
  const fromInputRef = useRef<HTMLInputElement>(null);
  const toInputRef = useRef<HTMLInputElement>(null);
  const calendarRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [activeField, setActiveField] = useState<"from" | "to" | null>(null);
  const [calendarCoords, setCalendarCoords] = useState<CalendarCoords | null>(null);
  const [fromText, setFromText] = useState("");
  const [toText, setToText] = useState("");
  const [selectedLabelKey, setSelectedLabelKey] = useState(
    "sidebar.normal.sportsTimeAll",
  );

  const fromDateObj = parseDisplayDate(fromText);
  const toDateObj = parseDisplayDate(toText);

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
    const removeScroll = addVerticalScrollListener(update);
    window.addEventListener("resize", update);
    return () => {
      removeScroll();
      window.removeEventListener("resize", update);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!open || activeGroupId !== "period" || !activeField) return;
    const updateCal = () => {
      const anchorEl =
        activeField === "to"
          ? toInputRef.current?.parentElement
          : fromInputRef.current?.parentElement;
      const anchor = (anchorEl ?? periodPanelRef.current)?.getBoundingClientRect();
      if (!anchor) return;
      const calRect = calendarRef.current?.getBoundingClientRect();
      const calW = calRect?.width ?? 252;
      const calH = calRect?.height ?? 290;
      const pad = 8;
      const safeTop = getViewportSafeTop(pad);

      // Anchor 4px above active input (covering Select period heading); flip below on top/header overflow
      let top = anchor.top - calH - 4;
      if (top < safeTop) {
        top = anchor.bottom + 4;
      }
      top = Math.max(safeTop, Math.min(top, window.innerHeight - calH - pad));

      // Align left to "from" when from is active, or right-align to "to" when to is active
      let left = activeField === "to" ? anchor.right - calW : anchor.left;
      if (left + calW > window.innerWidth - pad) {
        left = window.innerWidth - calW - pad;
      }
      left = Math.max(pad, left);

      setCalendarCoords({ top, left });
    };
    updateCal();
    const removeScroll = addVerticalScrollListener(updateCal);
    window.addEventListener("resize", updateCal);
    return () => {
      removeScroll();
      window.removeEventListener("resize", updateCal);
    };
  }, [open, activeGroupId, activeField]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target) &&
        !calendarRef.current?.contains(target)
      ) {
        setOpen(false);
        setActiveGroupId(null);
        setActiveField(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeField) {
          setActiveField(null);
        } else {
          setOpen(false);
          setActiveGroupId(null);
        }
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, activeField]);

  const activeGroup = TIME_FILTER_TREE.find(
    (item) =>
      item.id === activeGroupId &&
      (item.children?.length || item.hasCustomPanel),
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
            className="fixed z-20 rounded-lg border border-dropdown-row-border bg-surface-main shadow-md"
          >
            <ul className="m-0 list-none divide-y divide-dropdown-row-border rounded-lg p-0">
              {TIME_FILTER_TREE.map((item, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === TIME_FILTER_TREE.length - 1;
                const hasChildren = Boolean(
                  item.children?.length || item.hasCustomPanel,
                );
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
                        isFirst && "rounded-t-lg",
                        isLast && "rounded-b-lg",
                      )}
                      onClick={() => {
                        if (hasChildren) {
                          setActiveGroupId(item.id);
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
                    {hasChildren && isGroupOpen && item.hasCustomPanel ? (
                      <div
                        ref={periodPanelRef}
                        data-ui="sports-time-period-panel"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute top-0 left-full z-[60] w-68 rounded-lg border border-dropdown-row-border bg-surface-main p-2.5 shadow-md"
                      >
                        <p className="m-0 mb-2 text-md font-normal text-nav-mid">
                          {t(locale, "sidebar.normal.sportsTimeSelectPeriod")}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <PeriodDateInput
                            inputRef={fromInputRef}
                            placeholder={t(locale, "sidebar.normal.sportsTimeFrom")}
                            value={fromText}
                            active={activeField === "from"}
                            onFocusOpen={() => setActiveField("from")}
                            onChange={(val) => {
                              setFromText(val);
                              if (parseDisplayDate(val) && toDateObj) {
                                setSelectedLabelKey("sidebar.normal.sportsTimePeriod");
                                setOpen(false);
                                setActiveGroupId(null);
                                setActiveField(null);
                              }
                            }}
                            ariaLabel={t(locale, "sidebar.normal.sportsTimeFrom")}
                          />
                          <PeriodDateInput
                            inputRef={toInputRef}
                            placeholder={t(locale, "sidebar.normal.sportsTimeTo")}
                            value={toText}
                            active={activeField === "to"}
                            onFocusOpen={() => setActiveField("to")}
                            onChange={(val) => {
                              setToText(val);
                              if (fromDateObj && parseDisplayDate(val)) {
                                setSelectedLabelKey("sidebar.normal.sportsTimePeriod");
                                setOpen(false);
                                setActiveGroupId(null);
                                setActiveField(null);
                              }
                            }}
                            ariaLabel={t(locale, "sidebar.normal.sportsTimeTo")}
                          />
                        </div>
                      </div>
                    ) : hasChildren && isGroupOpen && activeGroup?.children ? (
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
          "flex min-h-control w-full cursor-pointer items-center gap-2 rounded-lg py-1",
          "border border-dropdown-row-border bg-surface-main px-2.5 text-left text-md text-nav-mid",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-nav-mid",
        )}
      >
        <IconFilterFilled
          className="size-4 shrink-0 text-nav-mid"
          aria-hidden
        />
        <span className="min-w-0 flex-1 leading-tight">
          {selectedLabelKey === "sidebar.normal.sportsTimePeriod" &&
          fromDateObj &&
          toDateObj
            ? `${t(locale, "sidebar.normal.sportsTimeFrom")} ${formatTriggerDate(fromDateObj)} ${t(locale, "sidebar.normal.sportsTimeTo")} ${formatTriggerDate(toDateObj)}`
            : t(locale, selectedLabelKey)}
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
      {open &&
      activeGroupId === "period" &&
      activeField &&
      typeof document !== "undefined"
        ? createPortal(
            <div
              ref={calendarRef}
              style={
                calendarCoords
                  ? {
                      top: `${calendarCoords.top}px`,
                      left: `${calendarCoords.left}px`,
                    }
                  : { top: "-9999px", left: "-9999px" }
              }
              className="fixed z-[25] w-[15.75rem]"
            >
              <SbCalendar
                selected={activeField === "from" ? fromDateObj : toDateObj}
                disablePast
                minDate={activeField === "to" ? fromDateObj : undefined}
                onSelect={(date) => {
                  if (!date) return;
                  if (activeField === "from") {
                    setFromText(formatDisplayDate(date));
                    if (toDateObj && date > toDateObj) {
                      setToText("");
                    }
                    setActiveField("to");
                    toInputRef.current?.focus();
                  } else {
                    setToText(formatDisplayDate(date));
                    setSelectedLabelKey("sidebar.normal.sportsTimePeriod");
                    setActiveField(null);
                    if (fromDateObj) {
                      setOpen(false);
                      setActiveGroupId(null);
                    }
                  }
                }}
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

/** P8.28 / P8.29 — SPORTS tab header (cascading time filter dropdown + events count + collapse/regions). */
export function LeftSidebarSportsMenuHeader({
  locale,
  sportsEventsCount,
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
          <span className="text-nav-mid">{sportsEventsCount}</span>{" "}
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
