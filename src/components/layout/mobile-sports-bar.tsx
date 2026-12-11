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
    <div className="border-b border-sb-border-subtle bg-sb-nav-mid md:hidden">
      <nav
        aria-label={t(locale, "nav.sportsMobile")}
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
                  ? "bg-sb-accent-cta text-white"
                  : "bg-sb-nav-control text-sb-text-on-nav"
              }`}
            >
              <span>{t(locale, item.labelKey)}</span>
              {item.eventCount != null ? (
                <span
                  className={`rounded-full px-1.5 text-[10px] ${
                    selected ? "bg-white/20" : "bg-sb-nav-deep opacity-90"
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