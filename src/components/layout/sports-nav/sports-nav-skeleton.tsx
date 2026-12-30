"use client";

import { layoutColumnLeft } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const pulse = "animate-pulse motion-reduce:animate-none";

/** Route-level `@sidebar` slot skeleton matching `NavSidebarShell` column geometry (`w-sidebar` fixed @ lg, hidden < md). */
export function SportsNavSlotSkeleton({
  locale,
  hideToolbar = false,
}: {
  locale: Locale;
  hideToolbar?: boolean;
}) {
  return (
    <aside
      data-layout-column="left"
      data-ui="left-sidebar-slot-skeleton"
      className={cn(
        layoutColumnLeft,
        "min-h-0 shrink-0 self-stretch overflow-hidden md:w-44 md:max-w-44 lg:fixed lg:left-[var(--layout-page-gutter-desktop)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-sidebar lg:max-w-none",
      )}
    >
      {!hideToolbar ? (
        <div
          className={cn(
            "mb-2 flex min-h-8 w-full shrink-0 items-center justify-between rounded-lg bg-nav-toggle-bg px-2.5",
            pulse,
          )}
        >
          <span className="h-3 w-20 rounded bg-nav-chrome-fg/25" />
          <span className="size-4 rounded bg-nav-chrome-fg/20" />
        </div>
      ) : null}
      <SportsNavExpandedSkeleton locale={locale} />
    </aside>
  );
}

/**
 * Expanded left-sidebar skeleton matching `SportsNavDeck` + `SportsMenuTabs`
 * + `SportsTree` + `SportsMenuBottomActions` at 254px width.
 */
export function SportsNavExpandedSkeleton({ locale }: { locale: Locale }) {
  return (
    <div
      data-ui="left-sidebar-skeleton"
      data-state="loading"
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className={cn("flex flex-col gap-2", pulse)}
    >
      {/* Deck stack: 3 collapsed rows + expanded Top Games card */}
      <div className="flex flex-col divide-y divide-nav-chrome-fg/15 overflow-hidden rounded-lg bg-sidebar-deck-row shadow-[var(--shadow-deck-elevated)]">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="flex min-h-8 items-center gap-2 p-2">
            <span className="size-4.5 shrink-0 rounded-full bg-nav-chrome-fg/25" />
            <span className="h-3.5 w-28 rounded bg-nav-chrome-fg/25" />
            <span className="ml-auto size-4 shrink-0 rounded bg-nav-chrome-fg/20" />
          </div>
        ))}
        <div className="flex flex-col">
          <div className="flex min-h-8 items-center gap-2 p-2">
            <span className="size-4.5 shrink-0 rounded-full bg-nav-chrome-fg/25" />
            <span className="h-3.5 w-20 rounded bg-nav-chrome-fg/25" />
            <span className="ml-auto h-3.5 w-14 rounded bg-nav-chrome-fg/20" />
          </div>
          <div className="flex flex-col gap-1.5 rounded-b-lg bg-surface-main p-2">
            <div className="flex items-center gap-1.5">
              <span className="size-4 shrink-0 rounded-full bg-sidebar-row-active" />
              <span className="h-3 w-36 rounded bg-sidebar-row-active" />
              <span className="ml-auto size-3.5 shrink-0 rounded bg-sidebar-row-active" />
            </div>
            <span className="h-2.5 w-24 rounded bg-sidebar-row-active" />
            {[0, 1].map((row) => (
              <div key={row} className="flex items-center gap-1.5">
                <span className="size-4 shrink-0 rounded-full bg-sidebar-row-active" />
                <span className="h-3 w-28 rounded bg-sidebar-row-active" />
                <span className="ml-auto h-3 w-8 rounded bg-sidebar-row-active" />
              </div>
            ))}
            <span className="h-2.5 w-20 rounded bg-sidebar-row-active" />
            <div className="grid grid-cols-3 gap-1 pt-0.5">
              <span className="h-7 rounded bg-border-list" />
              <span className="h-7 rounded bg-border-list" />
              <span className="h-7 rounded bg-border-list" />
            </div>
          </div>
        </div>
      </div>

      {/* Sports menu tabs + tree panel */}
      <div className="flex flex-col">
        <div className="grid grid-cols-2 overflow-hidden rounded-t-xl">
          <div className="flex min-h-8 items-center justify-center bg-nav-mid px-2">
            <span className="h-3 w-12 rounded bg-nav-chrome-fg/30" />
          </div>
          <div className="flex min-h-8 items-center justify-center bg-nav-toggle-bg px-2">
            <span className="h-3 w-14 rounded bg-nav-chrome-fg/20" />
          </div>
        </div>

        <div className="flex flex-col overflow-hidden rounded-b-xl bg-sidebar-surface shadow-[var(--shadow-surface-hairline)]">
          <div className="flex min-h-8 items-center justify-between border-b border-border-list bg-sidebar-menu-section-band px-2 py-1.5">
            <span className="h-3 w-16 rounded bg-sidebar-row-active" />
            <span className="size-4 rounded-full bg-sidebar-row-active" />
          </div>
          <div className="border-b border-border-list bg-sidebar-menu-section-band px-2 py-1.5">
            <span className="block h-3 w-8 rounded bg-sidebar-row-active" />
          </div>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <div
              key={idx}
              className="flex min-h-8 items-center gap-2 border-b border-border-list px-2 py-1.5"
            >
              <span className="size-4.5 shrink-0 rounded-full bg-sidebar-row-active" />
              <span className="h-3.5 w-32 rounded bg-sidebar-row-active" />
              <span className="ml-auto size-3.5 shrink-0 rounded bg-sidebar-row-active" />
            </div>
          ))}
          <div className="flex flex-col gap-1.5 p-2">
            <span className="h-8 w-full rounded-md bg-sidebar-row-active" />
            <span className="h-8 w-full rounded-md bg-sidebar-row-active" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Collapsed 32px icon-rail skeleton matching `NavSidebarCollapsedRail`
 * (no text placeholders, exact icon slot dimensions and vertical spacing).
 */
export function SportsNavCollapsedSkeleton({ locale }: { locale: Locale }) {
  return (
    <div
      data-ui="left-sidebar-collapsed-skeleton"
      data-state="loading"
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className={cn("flex w-full flex-col gap-1.5", pulse)}
    >
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="flex min-h-8 w-full items-center justify-center rounded-lg bg-sidebar-deck-row"
        >
          <span className="size-4.5 rounded-full bg-nav-chrome-fg/25" />
        </div>
      ))}

      <div className="flex w-full flex-col overflow-hidden rounded-lg bg-nav-mid">
        <div className="flex min-h-8 items-center justify-center">
          <span className="size-4.5 rounded-full bg-nav-chrome-fg/25" />
        </div>
        <div className="flex h-6 items-center justify-center bg-sidebar-row-active">
          <span className="h-2.5 w-5 rounded bg-nav-mid/25" />
        </div>
      </div>

      <div className="flex w-full flex-col divide-y divide-border-list overflow-hidden rounded-lg bg-sidebar-surface">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
          <div key={idx} className="flex min-h-8 items-center justify-center">
            <span className="size-4.5 rounded-full bg-sidebar-row-active" />
          </div>
        ))}
      </div>

      {[0, 1].map((idx) => (
        <div
          key={idx}
          className="flex min-h-8 w-full items-center justify-center rounded-lg bg-sidebar-row-active"
        >
          <span className="size-4.5 rounded bg-nav-mid/25" />
        </div>
      ))}
    </div>
  );
}

/** Explicit empty / error state for left sidebar (never shows an indefinite skeleton). */
export function SportsNavStatusCard({
  locale,
  variant,
  message,
  onRetry,
}: {
  locale: Locale;
  variant: "empty" | "error";
  message?: string;
  onRetry?: () => void;
}) {
  const text =
    message ??
    (variant === "error"
      ? t(locale, "common.error.loadFailed")
      : t(locale, "common.normal.noData"));

  return (
    <div
      data-ui="left-sidebar-status"
      data-state={variant}
      role={variant === "error" ? "alert" : "status"}
      className="flex flex-col items-center gap-2 rounded-lg bg-sidebar-surface p-3 text-center text-sm text-text-primary"
    >
      <p className="m-0 text-text-muted">{text}</p>
      {variant === "error" && onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-8 cursor-pointer rounded-md border-0 bg-nav-mid px-3 text-xs font-medium text-text-on-nav hover:bg-primary-emphasis"
        >
          {t(locale, "common.normal.retry")}
        </button>
      ) : null}
    </div>
  );
}
