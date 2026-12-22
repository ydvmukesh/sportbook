"use client";

import { SbButton } from "@/components/ui/sb-button";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { ResourceState } from "@/lib/ui-state";
import type { Locale } from "@/types/sportbook";

type SectionStatusProps<T> = {
  locale: Locale;
  state: ResourceState<T>;
  onRetry?: () => void;
  className?: string;
};

/** Compact section loading / empty / error / stale-refresh notice. */
export function SectionStatus<T>({
  locale,
  state,
  onRetry,
  className,
}: SectionStatusProps<T>) {
  if (state.phase === "success" && !state.stale) {
    return null;
  }

  if (state.phase === "loading") {
    return (
      <p
        data-ui="section-status"
        data-state="loading"
        role="status"
        aria-busy="true"
        className={cn(
          "m-0 rounded-sm bg-sidebar-surface p-3 px-2 text-center text-xs text-nav-mid",
          className,
        )}
      >
        {t(locale, "common.normal.loading")}
      </p>
    );
  }

  if (state.phase === "empty" && !state.stale) {
    return (
      <p
        data-ui="section-status"
        data-state="empty"
        role="status"
        className={cn(
          "m-0 rounded-sm bg-sidebar-surface p-3 px-2 text-center text-xs text-nav-mid",
          className,
        )}
      >
        {t(locale, "common.normal.noData")}
      </p>
    );
  }

  const messageKey =
    state.failure?.messageKey ??
    (state.phase === "error"
      ? "common.error.loadFailed"
      : "common.error.refreshFailed");

  return (
    <div
      data-ui="section-status"
      data-state={state.stale ? "stale" : "error"}
      data-failure={state.failure?.kind}
      role="alert"
      className={cn(
        "flex flex-col items-center gap-2 rounded-sm bg-sidebar-surface p-3 px-2 text-center text-xs text-nav-mid",
        className,
      )}
    >
      <p className="m-0">{t(locale, messageKey)}</p>
      {onRetry ? (
        <SbButton type="button" variant="primary" size="sm" onClick={onRetry}>
          {t(locale, "common.normal.retry")}
        </SbButton>
      ) : null}
    </div>
  );
}
