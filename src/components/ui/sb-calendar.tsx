"use client";

import {
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
} from "@tabler/icons-react";
import { useState } from "react";
import { DayPicker, type Matcher } from "react-day-picker";
import { cn } from "@/lib/cn";

type SbCalendarView = "days" | "months" | "years";
export type SbCalendarVariant = "default" | "flat";

type SbCalendarProps = {
  selected?: Date;
  onSelect: (date: Date | undefined) => void;
  minDate?: Date;
  maxDate?: Date;
  /** Disables all dates before today. Defaults to true when no maxDate/disableFuture is set. */
  disablePast?: boolean;
  /** Disables all dates after today (e.g. historical results). */
  disableFuture?: boolean;
  /** Prevents deselecting the active date on second click. Defaults to true. */
  required?: boolean;
  /** Optional label for the "Today" footer action, shown only in day view. */
  todayLabel?: string;
  variant?: SbCalendarVariant;
  locale?: string;
  className?: string;
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Lightweight calendar powered by `react-day-picker` v9 with Day -> Month -> Year
 * drill-down views, boundary locking (`minDate`/`maxDate`), and Monday-first grid.
 */
export function SbCalendar({
  selected,
  onSelect,
  minDate,
  maxDate,
  disablePast,
  disableFuture,
  required = true,
  todayLabel,
  variant = "default",
  locale = "en-US",
  className,
}: SbCalendarProps) {
  const isFlat = variant === "flat";
  const today = startOfDay(new Date());
  const effectiveMin = minDate
    ? startOfDay(minDate)
    : disablePast || (!maxDate && !disableFuture)
      ? today
      : undefined;
  const effectiveMax = maxDate
    ? startOfDay(maxDate)
    : disableFuture
      ? today
      : undefined;

  const normalizedSelected = selected ? startOfDay(selected) : undefined;
  const selectedTime = normalizedSelected?.getTime();
  const initialMonth = normalizedSelected ?? effectiveMax ?? effectiveMin ?? today;
  const [prevSelectedTime, setPrevSelectedTime] = useState<number | undefined>(selectedTime);
  const [displayMonth, setDisplayMonth] = useState<Date>(initialMonth);
  const [viewMode, setViewMode] = useState<SbCalendarView>("days");

  if (selectedTime !== prevSelectedTime) {
    setPrevSelectedTime(selectedTime);
    if (selectedTime !== undefined) {
      setDisplayMonth(new Date(selectedTime));
      setViewMode("days");
    }
  }

  const disabledMatchers: Matcher[] = [];
  if (effectiveMin) {
    disabledMatchers.push({ before: effectiveMin });
  }
  if (effectiveMax) {
    disabledMatchers.push({ after: effectiveMax });
  }

  const handleSelect = (date: Date | undefined) => {
    if (!date) {
      if (!required) onSelect(undefined);
      return;
    }
    const picked = startOfDay(date);
    if (effectiveMin && picked < effectiveMin) return;
    if (effectiveMax && picked > effectiveMax) return;
    onSelect(picked);
  };

  const viewYear = displayMonth.getFullYear();
  const minYear = effectiveMin?.getFullYear();
  const maxYear = effectiveMax?.getFullYear();

  const isMonthDisabled = (year: number, monthIndex: number) => {
    const firstOfMonth = new Date(year, monthIndex, 1);
    const lastOfMonth = new Date(year, monthIndex + 1, 0);
    if (effectiveMin && lastOfMonth < effectiveMin) return true;
    if (effectiveMax && firstOfMonth > effectiveMax) return true;
    return false;
  };

  const isYearDisabled = (year: number) => {
    if (minYear !== undefined && year < minYear) return true;
    if (maxYear !== undefined && year > maxYear) return true;
    return false;
  };

  const decadeStart = Math.floor(viewYear / 10) * 10;
  const decadeYears = Array.from({ length: 12 }, (_, idx) => decadeStart + idx);
  const flatYears = decadeYears.slice(0, 10);
  const monthNames = Array.from({ length: 12 }, (_, idx) =>
    new Date(2026, idx, 1).toLocaleString(locale, {
      month: isFlat ? "short" : "long",
    }),
  );

  const canPrevYear = minYear === undefined || viewYear - 1 >= minYear;
  const canNextYear = maxYear === undefined || viewYear + 1 <= maxYear;
  const canPrevMonth =
    minYear === undefined ||
    !isMonthDisabled(
      displayMonth.getMonth() === 0 ? viewYear - 1 : viewYear,
      displayMonth.getMonth() === 0 ? 11 : displayMonth.getMonth() - 1,
    );
  const canNextMonth =
    maxYear === undefined ||
    !isMonthDisabled(
      displayMonth.getMonth() === 11 ? viewYear + 1 : viewYear,
      displayMonth.getMonth() === 11 ? 0 : displayMonth.getMonth() + 1,
    );
  const canPrevDecade = minYear === undefined || decadeStart - 1 >= minYear;
  const canNextDecade = maxYear === undefined || decadeStart + 10 <= maxYear;

  const flatHeaderBtnClass =
    "flex w-5 h-7 cursor-pointer items-center justify-center rounded-none border-0 bg-transparent p-0 text-text-primary transition-colors hover:bg-statistic-row-hover disabled:pointer-events-none disabled:opacity-35";

  return (
    <div
      data-ui="sb-calendar"
      data-variant={variant}
      onMouseDown={(e) => e.stopPropagation()}
      className={cn(
        isFlat
          ? "w-[15.625rem] max-w-[15.625rem] rounded-none border-0 bg-surface-main p-3 shadow-md select-none"
          : "rounded-lg border border-dropdown-row-border bg-surface-main p-2 shadow-lg select-none",
        className,
      )}
    >
      {viewMode === "days" ? (
        <>
          {isFlat ? (
            <div className="mb-1.5 flex h-8 items-center justify-between">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Previous year"
                  disabled={!canPrevYear}
                  onClick={() =>
                    setDisplayMonth(new Date(viewYear - 1, displayMonth.getMonth(), 1))
                  }
                  className={flatHeaderBtnClass}
                >
                  <IconChevronsLeft className="size-5" stroke={1.15} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Previous month"
                  disabled={!canPrevMonth}
                  onClick={() =>
                    setDisplayMonth(new Date(viewYear, displayMonth.getMonth() - 1, 1))
                  }
                  className={flatHeaderBtnClass}
                >
                  <IconChevronLeft className="size-5" stroke={1.15} aria-hidden />
                </button>
              </div>
              <div className="flex items-center gap-0">
                <button
                  type="button"
                  onClick={() => setViewMode("months")}
                  className="cursor-pointer rounded-sm border-0 bg-transparent px-2 py-1 text-md font-normal text-text-primary transition-colors hover:bg-statistic-row-hover hover:text-nav-mid"
                >
                  {displayMonth.toLocaleString(locale, { month: "short" })}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("years")}
                  className="cursor-pointer rounded-sm border-0 bg-transparent px-2 py-1 text-md font-normal text-text-primary tabular-nums transition-colors hover:bg-statistic-row-hover hover:text-nav-mid"
                >
                  {viewYear}
                </button>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={!canNextMonth}
                  onClick={() =>
                    setDisplayMonth(new Date(viewYear, displayMonth.getMonth() + 1, 1))
                  }
                  className={flatHeaderBtnClass}
                >
                  <IconChevronRight className="size-5" stroke={1.15} aria-hidden />
                </button>
                <button
                  type="button"
                  aria-label="Next year"
                  disabled={!canNextYear}
                  onClick={() =>
                    setDisplayMonth(new Date(viewYear + 1, displayMonth.getMonth(), 1))
                  }
                  className={flatHeaderBtnClass}
                >
                  <IconChevronsRight className="size-5" stroke={1.15} aria-hidden />
                </button>
              </div>
            </div>
          ) : null}
          <DayPicker
            mode="single"
            required={required}
            weekStartsOn={1}
            selected={normalizedSelected}
            onSelect={handleSelect}
            month={displayMonth}
            onMonthChange={setDisplayMonth}
            startMonth={effectiveMin}
            endMonth={effectiveMax}
            disabled={disabledMatchers.length > 0 ? disabledMatchers : undefined}
            showOutsideDays={isFlat}
            hideNavigation={isFlat}
            formatters={{
              formatCaption: (date: Date) =>
                date.toLocaleString(locale, { month: "short", year: "numeric" }),
              formatWeekdayName: (date) =>
                isFlat
                  ? date.toLocaleString(locale, { weekday: "short" }).slice(0, 2).toUpperCase()
                  : date.toLocaleString(locale, { weekday: "short" }),
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === "left" ? (
                  <IconChevronLeft className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
                ) : (
                  <IconChevronRight className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
                ),
              CaptionLabel: ({ children }) => (
                <button
                  type="button"
                  onClick={() => setViewMode("months")}
                  className="cursor-pointer rounded-md border-0 bg-transparent px-4 py-0.5 text-base font-normal text-nav-mid transition-colors hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid"
                >
                  {children}
                </button>
              ),
            }}
            classNames={{
              root: "w-full select-none",
              months: "relative flex flex-col",
              month: "flex flex-col gap-1",
              month_caption: isFlat
                ? "hidden"
                : "flex h-8 items-center justify-center border-b border-border-list pb-1.5",
              caption_label: "text-base font-normal text-nav-mid",
              nav: "pointer-events-none absolute inset-x-0 top-0 flex h-7 items-center justify-between",
              button_previous:
                "pointer-events-auto flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35",
              button_next:
                "pointer-events-auto flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35",
              month_grid: "w-full border-collapse",
              weekdays: "grid grid-cols-7",
              weekday: isFlat
                ? "py-1.5 text-center text-sm font-bold text-text-primary"
                : "py-1 text-center text-sm font-normal text-text-muted",
              weeks: "flex flex-col gap-0.5",
              week: "grid grid-cols-7",
              day: isFlat
                ? "flex h-8 w-full items-center justify-center p-0 text-center text-sm font-normal text-text-primary"
                : "flex h-7 w-full items-center justify-center p-0 text-center text-md font-normal text-nav-mid",
              day_button: isFlat
                ? "flex h-8 w-full cursor-pointer items-center justify-center rounded-none border-0 bg-transparent p-0 text-sm font-normal text-inherit hover:bg-statistic-row-hover hover:text-nav-mid focus-visible:outline-2 focus-visible:outline-nav-mid"
                : "flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-md font-normal text-inherit hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid",
              selected: isFlat
                ? "[&>button]:bg-statistic-item-active [&>button]:font-medium [&>button]:text-text-on-nav [&>button]:hover:bg-statistic-item-active"
                : "[&>button]:bg-nav-mid [&>button]:text-text-on-nav [&>button]:hover:bg-nav-mid",
              today: isFlat
                ? "font-medium"
                : "font-medium [&>button]:ring-1 [&>button]:ring-inset [&>button]:ring-nav-mid/35",
              outside: isFlat ? "text-text-muted/50" : "",
              disabled:
                "text-text-muted/50 [&>button]:pointer-events-none [&>button]:cursor-default [&>button]:hover:bg-transparent",
              hidden: "invisible",
            }}
          />
          {todayLabel ? (
            <div className="mt-1.5 border-t border-border-list pt-1.5 text-center">
              <button
                type="button"
                disabled={normalizedSelected?.getTime() === today.getTime()}
                onClick={() => handleSelect(today)}
                className="cursor-pointer border-0 bg-transparent p-0 text-sm text-nav-mid underline decoration-dashed underline-offset-2 hover:text-text-primary disabled:cursor-default disabled:text-text-muted/60 disabled:no-underline"
              >
                {todayLabel}
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      {viewMode === "months" ? (
        <div className="flex flex-col gap-1.5">
          <div
            className={cn(
              "flex h-8 items-center justify-between",
              !isFlat && "border-b border-border-list pb-1.5",
            )}
          >
            <button
              type="button"
              aria-label="Previous year"
              disabled={!canPrevYear}
              onClick={() => setDisplayMonth(new Date(viewYear - 1, displayMonth.getMonth(), 1))}
              className={
                isFlat
                  ? flatHeaderBtnClass
                  : "flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35"
              }
            >
              {isFlat ? (
                <IconChevronsLeft className="size-5" stroke={1.15} aria-hidden />
              ) : (
                <IconChevronLeft className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
              )}
            </button>
            <button
              type="button"
              onClick={() => setViewMode("years")}
              className={cn(
                "cursor-pointer border-0 bg-transparent px-4 py-0.5 text-base font-normal transition-colors focus-visible:outline-2 focus-visible:outline-nav-mid",
                isFlat
                  ? "rounded-sm text-text-primary tabular-nums hover:bg-statistic-row-hover hover:text-nav-mid"
                  : "rounded-md text-nav-mid hover:bg-sidebar-row-active",
              )}
            >
              {viewYear}
            </button>
            <button
              type="button"
              aria-label="Next year"
              disabled={!canNextYear}
              onClick={() => setDisplayMonth(new Date(viewYear + 1, displayMonth.getMonth(), 1))}
              className={
                isFlat
                  ? flatHeaderBtnClass
                  : "flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35"
              }
            >
              {isFlat ? (
                <IconChevronsRight className="size-5" stroke={1.15} aria-hidden />
              ) : (
                <IconChevronRight className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
              )}
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1 pt-0.5">
            {monthNames.map((label, monthIdx) => {
              const disabled = isMonthDisabled(viewYear, monthIdx);
              const isSelectedMonth =
                normalizedSelected?.getFullYear() === viewYear &&
                normalizedSelected?.getMonth() === monthIdx;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setDisplayMonth(new Date(viewYear, monthIdx, 1));
                    setViewMode("days");
                  }}
                  className={cn(
                    "flex items-center justify-center border-0 px-1 font-normal transition-colors focus-visible:outline-2 focus-visible:outline-nav-mid",
                    isFlat ? "h-11 rounded-none text-md" : "h-8 rounded-md text-md",
                    isSelectedMonth
                      ? isFlat
                        ? "bg-statistic-item-active font-medium text-text-on-nav"
                        : "bg-nav-mid font-medium text-text-on-nav"
                      : disabled
                        ? "pointer-events-none cursor-default bg-transparent text-text-muted/50"
                        : isFlat
                          ? "cursor-pointer bg-transparent text-text-primary hover:bg-statistic-row-hover hover:text-nav-mid"
                          : "cursor-pointer bg-transparent text-nav-mid hover:bg-sidebar-row-active",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {viewMode === "years" ? (
        <div className="flex flex-col gap-1.5">
          <div
            className={cn(
              "flex h-8 items-center justify-between",
              !isFlat && "border-b border-border-list pb-1.5",
            )}
          >
            <button
              type="button"
              aria-label="Previous decade"
              disabled={!canPrevDecade}
              onClick={() =>
                setDisplayMonth(new Date(decadeStart - 10, displayMonth.getMonth(), 1))
              }
              className={
                isFlat
                  ? flatHeaderBtnClass
                  : "flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35"
              }
            >
              {isFlat ? (
                <IconChevronsLeft className="size-5" stroke={1.15} aria-hidden />
              ) : (
                <IconChevronLeft className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
              )}
            </button>
            <span
              className={cn(
                "px-2 py-0.5 text-base font-normal tabular-nums",
                isFlat ? "text-text-primary" : "text-nav-mid",
              )}
            >
              {decadeStart} {isFlat ? "~" : "-"} {decadeStart + 9}
            </span>
            <button
              type="button"
              aria-label="Next decade"
              disabled={!canNextDecade}
              onClick={() =>
                setDisplayMonth(new Date(decadeStart + 10, displayMonth.getMonth(), 1))
              }
              className={
                isFlat
                  ? flatHeaderBtnClass
                  : "flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid disabled:pointer-events-none disabled:opacity-35"
              }
            >
              {isFlat ? (
                <IconChevronsRight className="size-5" stroke={1.15} aria-hidden />
              ) : (
                <IconChevronRight className="size-5 text-nav-m.15id" stroke={2} aria-hidden />
              )}
            </button>
          </div>
          <div className={cn("grid gap-1 pt-0.5", isFlat ? "grid-cols-2" : "grid-cols-3")}>
            {(isFlat ? flatYears : decadeYears).map((yr) => {
              const disabled = isYearDisabled(yr);
              const isSelectedYear = normalizedSelected?.getFullYear() === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    setDisplayMonth(new Date(yr, displayMonth.getMonth(), 1));
                    setViewMode("months");
                  }}
                  className={cn(
                    "flex items-center justify-center border-0 px-1 text-md font-normal tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-nav-mid",
                    isFlat ? "h-10 rounded-none" : "h-8 rounded-md",
                    isSelectedYear
                      ? isFlat
                        ? "bg-statistic-item-active font-medium text-text-on-nav"
                        : "bg-nav-mid font-medium text-text-on-nav"
                      : disabled
                        ? "pointer-events-none cursor-default bg-transparent text-text-muted/50"
                        : isFlat
                          ? "cursor-pointer bg-transparent text-text-primary hover:bg-statistic-row-hover hover:text-nav-mid"
                          : "cursor-pointer bg-transparent text-nav-mid hover:bg-sidebar-row-active",
                  )}
                >
                  {yr}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
