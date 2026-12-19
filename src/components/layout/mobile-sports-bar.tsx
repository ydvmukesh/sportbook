"use client";

import { t } from "@/lib/i18n";
import { useSportsNav } from "@/components/sports/sports-nav-provider";
import type { Locale, SportMenuNode } from "@/types/sportbook";

type MobileSportsBarProps = {
  locale: Locale;
  items: SportMenuNode[];
};

export function MobileSportsBar({ locale, items }: MobileSportsBarProps) {
  const { selectedSportId, setSelectedSportId } = useSportsNav();

  return (
    <div className="border-b border-border-subtle bg-nav-mid md:hidden">
      <nav
        aria-label={t(locale, "nav.normal.sportsMobile")}
        className="flex gap-1 overflow-x-auto px-2 py-2"
      >
        {items.map((item) => {
          const selected = selectedSportId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => setSelectedSportId(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                selected
                  ? "bg-accent-cta text-white"
                  : "bg-nav-control text-text-on-nav"
              }`}
            >
              <span>{t(locale, item.labelKey)}</span>
              {item.eventCount != null ? (
                <span
                  className={`rounded-full px-1.5 text-[0.625rem] ${
                    selected ? "bg-white/20" : "bg-nav-deep opacity-90"
                  }`}
                >
                  {item.eventCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}