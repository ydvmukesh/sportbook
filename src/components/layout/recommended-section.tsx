"use client";

import { IconThumbUp } from "@tabler/icons-react";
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
  return <IconThumbUp className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />;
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