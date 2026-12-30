"use client";

import { useState } from "react";
import { retryRecommendedResource } from "@/actions/recommended.actions";
import { DeckMatchCard } from "@/components/layout/left-sidebar/deck-match-card";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { SectionStatus } from "@/components/ui/section-status";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { ResourceState } from "@/lib/ui-state";
import type { Locale, RecommendedFeed } from "@/types/sportbook";

type RecommendedPanelProps = {
  locale: Locale;
  initialState: ResourceState<RecommendedFeed>;
};

function RecommendedBody({ locale, initialState }: RecommendedPanelProps) {
  const [state, setState] = useState(initialState);

  async function retry() {
    const keepVisible = state.data !== null;
    if (!keepVisible) {
      setState({
        phase: "loading",
        data: null,
        failure: null,
        stale: false,
      });
    }
    const next = await retryRecommendedResource(locale, state);
    setState(next);
  }

  if (state.phase === "loading" || (state.phase === "error" && !state.data)) {
    return <SectionStatus locale={locale} state={state} onRetry={retry} />;
  }

  const items = state.data?.items ?? [];
  if (items.length === 0) {
    return null;
  }

  return (
    <div
      data-ui="recommended-panel"
      data-state={state.stale ? "stale" : state.phase}
    >
      {state.stale ? (
        <SectionStatus locale={locale} state={state} onRetry={retry} />
      ) : null}
      <div className="flex flex-col overflow-hidden rounded-t-none rounded-b-lg bg-surface-main">
        <ul className="m-0 list-none divide-y divide-deck-match-border p-0">
          {items.map((item) => (
            <li key={item.id}>
              <DeckMatchCard locale={locale} match={item} />
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={cn(
            "w-full cursor-pointer border-0 border-t border-deck-match-border bg-sidebar-row-hover",
            "p-2 px-3 text-xs font-medium text-nav-mid hover:bg-sidebar-row-active",
            "focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-text-primary",
          )}
        >
          {t(locale, "sidebar.normal.recommendedShowAll")}
        </button>
      </div>
    </div>
  );
}

export function RecommendedPanel({ locale, initialState }: RecommendedPanelProps) {
  return (
    <SectionErrorBoundary locale={locale}>
      <RecommendedBody locale={locale} initialState={initialState} />
    </SectionErrorBoundary>
  );
}