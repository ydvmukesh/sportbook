"use client";

import { layoutColumnRight } from "@/lib/betting-layout-classes";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const pulse = "animate-pulse motion-reduce:animate-none";

/** Route-level Suspense fallback matching `BettingPanel` column geometry (`w-betting-panel` fixed @ lg). */
export function BettingPanelSlotSkeleton({ locale }: { locale: Locale }) {
  return (
    <aside
      data-layout-column="right"
      data-ui="betting-panel-slot-skeleton"
      className={cn(
        layoutColumnRight,
        "min-h-0 shrink-0 self-stretch overflow-hidden",
        "w-full max-w-betting-panel",
        "lg:fixed lg:right-[var(--layout-betting-panel-right)] lg:top-[var(--sticky-sidebar-top)] lg:z-30 lg:max-h-[var(--sidebar-max-height)] lg:w-betting-panel",
      )}
    >
      <div
        className={cn(
          "mb-2 flex min-h-8 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-nav-toggle-bg px-2.5",
          pulse,
        )}
      >
        <span className="h-3 w-20 rounded bg-rail-chrome-fg/25" />
        <span className="size-3.5 rounded bg-rail-chrome-fg/20" />
      </div>
      <BettingPanelExpandedSkeleton locale={locale} />
    </aside>
  );
}

/**
 * Expanded betting-panel skeleton matching `RegistrationWidget` + `BetSlipPanel`
 * + `MobileAppWidget` at 254px width.
 */
export function BettingPanelExpandedSkeleton({ locale }: { locale: Locale }) {
  return (
    <div
      data-ui="betting-panel-skeleton"
      data-state="loading"
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className={cn("flex flex-col gap-2", pulse)}
    >
      {/* Registration card */}
      <div className="flex flex-col gap-2 overflow-hidden rounded-lg bg-surface-main p-2.5">
        <span className="mx-auto h-4 w-28 rounded bg-sidebar-row-active" />
        <div className="grid grid-cols-2 overflow-hidden rounded-md">
          <div className="flex h-8 items-center justify-center bg-nav-mid">
            <span className="h-3 w-14 rounded bg-rail-chrome-fg/30" />
          </div>
          <div className="flex h-8 items-center justify-center bg-sidebar-row-active">
            <span className="h-3 w-14 rounded bg-nav-mid/25" />
          </div>
        </div>
        <div className="flex h-9 items-center gap-2 rounded-lg border border-border-list px-2.5">
          <span className="size-5 shrink-0 rounded-full bg-sidebar-row-active" />
          <span className="h-3.5 w-20 rounded bg-sidebar-row-active" />
        </div>
        <div className="flex h-9 items-center rounded-lg border border-border-list px-2.5">
          <span className="h-3.5 w-24 rounded bg-sidebar-row-active" />
        </div>
        <div className="flex h-9 items-center rounded-lg border border-border-list px-2.5">
          <span className="h-3.5 w-28 rounded bg-sidebar-row-active" />
        </div>
        <span className="h-8 w-full rounded-md bg-accent-cta/40" />
        <div className="flex flex-col items-center gap-1 py-0.5">
          <span className="h-2.5 w-4/5 rounded bg-sidebar-row-active" />
          <span className="h-2.5 w-3/5 rounded bg-sidebar-row-active" />
        </div>
        <div className="-mx-2.5 -mb-2.5 flex h-8 items-center justify-center bg-nav-toggle-bg">
          <span className="h-3 w-36 rounded bg-rail-chrome-fg/25" />
        </div>
      </div>

      {/* Bet slip card */}
      <div className="flex flex-col overflow-hidden rounded-lg bg-surface-main">
        <div className="grid grid-cols-2">
          <div className="flex h-8 items-center justify-center bg-nav-mid">
            <span className="h-3 w-14 rounded bg-rail-chrome-fg/30" />
          </div>
          <div className="flex h-8 items-center justify-center bg-nav-toggle-bg">
            <span className="h-3 w-14 rounded bg-rail-chrome-fg/20" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-2 p-3">
          <span className="h-3 w-36 rounded bg-sidebar-row-active" />
          <span className="h-3 w-44 rounded bg-sidebar-row-active" />
          <span className="h-8 w-full rounded bg-border-list" />
        </div>
      </div>

      {/* Mobile app promo card */}
      <div className="flex items-center gap-2.5 rounded-lg bg-surface-main p-2.5">
        <span className="size-9 shrink-0 rounded-md bg-sidebar-row-active" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="h-3 w-24 rounded bg-sidebar-row-active" />
          <span className="h-2.5 w-32 rounded bg-sidebar-row-active" />
        </div>
      </div>
    </div>
  );
}

/**
 * Collapsed 32px vertical edge skeleton matching `BettingPanelCollapsedEdge`
 * (no text placeholders, exact 32px rail width and vertical strip heights).
 */
export function BettingPanelCollapsedSkeleton({ locale }: { locale: Locale }) {
  return (
    <div
      data-ui="betting-panel-collapsed-skeleton"
      data-state="loading"
      role="status"
      aria-busy="true"
      aria-label={t(locale, "common.normal.loading")}
      className={cn("flex w-full flex-col gap-1.5", pulse)}
    >
      <span className="h-28 w-full rounded-lg bg-accent-cta/60" />
      <span className="h-24 w-full rounded-lg bg-primary" />
      <span className="h-24 w-full rounded-lg bg-surface-main/80" />
    </div>
  );
}

/** Explicit empty / error state for right rail (never shows an indefinite skeleton). */
export function BettingPanelStatusCard({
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
      data-ui="betting-panel-status"
      data-state={variant}
      role={variant === "error" ? "alert" : "status"}
      className="flex flex-col items-center gap-2 rounded-lg bg-surface-main p-3 text-center text-sm text-text-primary"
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
