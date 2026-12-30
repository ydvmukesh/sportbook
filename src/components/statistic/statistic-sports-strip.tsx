"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  buildStatisticSportDatePath,
  DEFAULT_STATISTIC_DATE,
  parseStatisticRoute,
} from "@/lib/statistic-route";
import { SidebarSportIcon } from "@/components/ui/sidebar-sport-icon";
import type { Locale } from "@/types/sportbook";
import type { StatisticSportTab } from "@/types/statistic";

interface StatisticSportsStripProps {
  locale: Locale;
  sports: StatisticSportTab[];
}

export function StatisticSportsStrip({
  locale,
  sports,
}: StatisticSportsStripProps) {
  const pathname = usePathname() ?? "";
  const scrollRef = useRef<HTMLDivElement>(null);

  const route = useMemo(() => {
    const idx = pathname.indexOf("/statistic");
    if (idx === -1) return null;
    const rest = pathname
      .slice(idx + "/statistic".length)
      .split("/")
      .filter(Boolean);
    return parseStatisticRoute(rest);
  }, [pathname]);

  const activeSportSlug =
    route?.mode === "sport-date" ||
    route?.mode === "tournament" ||
    route?.mode === "rating"
      ? route.sportSlug
      : (sports[0]?.slug ?? "football");

  const activeDate =
    route?.mode === "overview" ||
    route?.mode === "date" ||
    route?.mode === "sport-date"
      ? route.date
      : DEFAULT_STATISTIC_DATE;

  const scrollByAmount = (delta: number) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section className="overflow-hidden rounded-t-sm border border-b-0 border-border-list bg-surface-main">
      <header className="bg-primary-hover px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-text-on-nav">
        {t(locale, "statistic.normal.sports")}
      </header>

      <div className="relative flex items-center border-b border-border-list bg-surface-main">
        <button
          type="button"
          onClick={() => scrollByAmount(-240)}
          aria-label={t(locale, "common.normal.previous")}
          className="flex h-16 w-8 shrink-0 items-center justify-center text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
        >
          <IconChevronLeft size={16} stroke={2.2} aria-hidden="true" />
        </button>

        <div
          ref={scrollRef}
          className="flex flex-1 items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {sports.map((sport) => {
            const isActive = sport.slug === activeSportSlug;
            return (
              <Link
                key={sport.slug}
                href={buildStatisticSportDatePath(
                  locale,
                  sport.slug,
                  activeDate,
                )}
                className={cn(
                  "flex min-w-[6.25rem] shrink-0 flex-col items-center justify-center gap-1.5 border-b-2 px-3 py-2.5 text-sm transition-colors",
                  isActive
                    ? "border-accent-cta font-semibold text-text-primary"
                    : "border-transparent text-text-primary hover:bg-sidebar-menu-section-band",
                )}
              >
                <SidebarSportIcon
                  token={sport.iconToken}
                  className="h-6 w-6 text-nav-mid"
                />
                <span className="whitespace-nowrap">{sport.name}</span>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByAmount(240)}
          aria-label={t(locale, "common.normal.next")}
          className="flex h-16 w-8 shrink-0 items-center justify-center text-nav-mid transition-colors hover:bg-sidebar-menu-section-band"
        >
          <IconChevronRight size={16} stroke={2.2} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
