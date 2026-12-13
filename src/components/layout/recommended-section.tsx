"use client";

import { LeftSidebarDeckSection } from "@/components/layout/left-sidebar-deck-section";
import { SidebarDeckMatchCard } from "@/components/layout/sidebar-deck-match-card";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, RecommendedFeed } from "@/types/sportbook";

type RecommendedSectionProps = {
  locale: Locale;
  feed: RecommendedFeed;
  stacked?: boolean;
};

function ThumbsUpIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-4 w-4 shrink-0"
      aria-hidden
      focusable="false"
    >
      <path
        fill="currentColor"
        d="M3.25 7H.75a.75.75 0 0 0-.75.75v7.5c0 .41.34.75.75.75h2.5c.41 0 .75-.34.75-.75v-7.5A.75.75 0 0 0 3.25 7ZM2 14.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Zm10-12.2c0 1.32-.81 2.06-1.04 2.95h3.18c1.04 0 1.86.87 1.86 1.82 0 .56-.24 1.16-.6 1.53h-.01c.3.74.26 1.76-.3 2.49.28.8 0 1.8-.5 2.34.13.55.07 1.01-.2 1.4-.63.9-2.21.92-3.55.92h-.09c-1.5 0-2.74-.55-3.74-1-.5-.21-1.15-.49-1.64-.5a.38.38 0 0 1-.37-.37V7.45c0-.1.04-.2.11-.27C6.35 5.96 6.88 4.66 7.9 3.65c.46-.47.63-1.17.79-1.84C8.83 1.23 9.12 0 9.75 0 10.5 0 12 .25 12 2.55Z"
      />
    </svg>
  );
}

export function RecommendedSection({
  locale,
  feed,
  stacked,
}: RecommendedSectionProps) {
  return (
    <LeftSidebarDeckSection
      locale={locale}
      region="left-sidebar-recommended"
      titleMessageKey="sidebar.normal.recommended"
      icon={<ThumbsUpIcon />}
      stacked={stacked}
    >
      {feed.items.length > 0 ? (
        <div className="flex flex-col overflow-hidden rounded-sm bg-surface-main">
          <ul className="m-0 list-none divide-y divide-deck-match-border p-0">
            {feed.items.map((item) => (
              <li key={item.id}>
                <SidebarDeckMatchCard locale={locale} match={item} />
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
      ) : null}
    </LeftSidebarDeckSection>
  );
}