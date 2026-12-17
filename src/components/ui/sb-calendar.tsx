"use client";

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { DayPicker } from "react-day-picker";
import { cn } from "@/lib/cn";

type SbCalendarProps = {
  selected?: Date;
  onSelect: (date: Date | undefined) => void;
  minDate?: Date;
  className?: string;
};

/**
 * Lightweight calendar powered by `react-day-picker` v9, styled to match
 * the Monday-first reference period picker (`Dec 2026`, muted past days, `#276aa5` active).
 */
export function SbCalendar({
  selected,
  onSelect,
  minDate,
  className,
}: SbCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const effectiveMin = minDate ?? today;

  return (
    <div
      data-ui="sb-calendar"
      className={cn(
        "rounded-lg border border-dropdown-row-border bg-surface-main p-3 shadow-lg",
        className,
      )}
    >
      <DayPicker
        mode="single"
        weekStartsOn={1}
        selected={selected}
        onSelect={onSelect}
        defaultMonth={selected ?? effectiveMin}
        disabled={{ before: effectiveMin }}
        showOutsideDays={false}
        formatters={{
          formatCaption: (date: Date) =>
            date.toLocaleString("en-US", { month: "short", year: "numeric" }),
          formatWeekdayName: (date) =>
            date.toLocaleString("en-US", { weekday: "short" }),
        }}
        components={{
          Chevron: ({ orientation }) =>
            orientation === "left" ? (
              <IconChevronLeft className="size-4 text-nav-mid" stroke={2} aria-hidden />
            ) : (
              <IconChevronRight className="size-4 text-nav-mid" stroke={2} aria-hidden />
            ),
        }}
        classNames={{
          root: "w-full select-none",
          months: "relative flex flex-col",
          month: "flex flex-col gap-2",
          month_caption:
            "flex h-7 items-center justify-center border-b border-border-list pb-2",
          caption_label: "text-base font-normal text-nav-mid",
          nav: "pointer-events-none absolute inset-x-0 top-0 flex h-7 items-center justify-between",
          button_previous:
            "pointer-events-auto flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-hover focus-visible:outline-2 focus-visible:outline-nav-mid",
          button_next:
            "pointer-events-auto flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 hover:bg-sidebar-row-hover focus-visible:outline-2 focus-visible:outline-nav-mid",
          month_grid: "w-full border-collapse",
          weekdays: "grid grid-cols-7",
          weekday:
            "py-1.5 text-center text-sm font-normal text-text-muted",
          weeks: "flex flex-col",
          week: "grid grid-cols-7",
          day: "flex h-8 w-8 items-center justify-center p-0 text-center text-md font-normal text-nav-mid",
          day_button:
            "flex size-8 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-md font-normal text-inherit hover:bg-sidebar-row-active focus-visible:outline-2 focus-visible:outline-nav-mid",
          selected:
            "[&>button]:bg-nav-mid [&>button]:text-text-on-nav [&>button]:hover:bg-nav-mid",
          today: "font-medium",
          disabled:
            "text-text-muted/70 [&>button]:cursor-default [&>button]:hover:bg-transparent",
          hidden: "invisible",
        }}
      />
    </div>
  );
}
