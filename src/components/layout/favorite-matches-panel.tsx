"use client";

import { IconStar, IconStarFilled } from "@tabler/icons-react";
import { useState } from "react";
import { SectionErrorBoundary } from "@/components/ui/section-error-boundary";
import { SectionStatus } from "@/components/ui/section-status";
import { retryFavoriteMatchesResource } from "@/actions/favorite-matches.actions";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { ResourceState } from "@/lib/ui-state";
import type { FavoriteMatchesFeed, Locale } from "@/types/sportbook";

const sublistItemClass = cn(
  "block w-full cursor-pointer rounded-sm border-0 bg-nav-toggle-bg",
  "p-2 px-3 text-left text-nav-toggle-text hover:bg-nav-control",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text-on-nav",
);

type FavoriteMatchesPanelProps = {
  locale: Locale;
  initialState: ResourceState<FavoriteMatchesFeed>;
};

function FavoriteMatchesBody({
  locale,
  initialState,
}: FavoriteMatchesPanelProps) {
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
    const next = await retryFavoriteMatchesResource(locale, state);
    setState(next);
  }

  if (state.phase === "loading" || (state.phase === "error" && !state.data)) {
    return <SectionStatus locale={locale} state={state} onRetry={retry} />;
  }

  const items = state.data?.items ?? [];

  return (
    <div data-ui="favorite-matches-panel" data-state={state.stale ? "stale" : state.phase}>
      {state.stale ? (
        <SectionStatus locale={locale} state={state} onRetry={retry} />
      ) : null}
      {items.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className={sublistItemClass}>
                <span className="block truncate text-xs font-medium">
                  {t(locale, item.homeNameKey)} — {t(locale, item.awayNameKey)}
                </span>
                {item.championshipKey ? (
                  <span className="block truncate text-2xs opacity-75">
                    {t(locale, item.championshipKey)}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="m-0 flex h-30 flex-col items-center justify-center rounded-t-none rounded-b-lg bg-sidebar-surface p-3 px-4 text-center text-md leading-[1.35] text-nav-mid">
          <p className="">
            {t(locale, "sidebar.normal.favoritesEmptyPress")}{" "}
            <IconStar
              className="inline h-3.5 w-3.5 align-[-0.125rem] text-accent-cta"
              aria-hidden
            />{" "}
            {t(locale, "sidebar.normal.favoritesEmptySuffix")}
          </p>
        </div>
      )}
    </div>
  );
}

/** Independent favorites section: empty, error, retry, and render isolation. */
export function FavoriteMatchesPanel(props: FavoriteMatchesPanelProps) {
  return (
    <SectionErrorBoundary locale={props.locale}>
      <FavoriteMatchesBody {...props} />
    </SectionErrorBoundary>
  );
}
