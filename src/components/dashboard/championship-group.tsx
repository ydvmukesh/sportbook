import Image from "next/image";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Championship, Locale } from "@/types/sportbook";
import { EventRow } from "./event-row";

type ChampionshipGroupProps = {
  locale: Locale;
  championship: Championship;
};

const MARKET_HEAD_LABEL_KEYS = [
  "outcome.market1",
  "outcome.marketX",
  "outcome.market2",
  "outcome.market1x",
  "outcome.market12",
  "outcome.market2x",
  "outcome.marketMore",
] as const;

export function ChampionshipGroup({
  locale,
  championship,
}: ChampionshipGroupProps) {
  const extendedMarkets = championship.events.some(
    (event) =>
      event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0,
  );
  const headKeys = extendedMarkets
    ? MARKET_HEAD_LABEL_KEYS
    : (["outcome.market1", "outcome.marketX", "outcome.market2"] as const);

  return (
    <section
      className="overflow-hidden rounded-sb-sm border border-sb-border-subtle bg-sb-surface-main"
      data-sb="match-champ"
      data-sb-extended-markets={extendedMarkets ? "true" : "false"}
      aria-labelledby={`champ-${championship.id}`}
    >
      <header
        className="flex items-center justify-between gap-sb-2 border-b border-sb-border-subtle bg-sb-champ-head px-sb-2 py-1.5"
        data-sb="match-champ-head"
      >
        <div className="flex min-w-0 items-center gap-sb-1">
          <Image
            src="/assets/ui/match-icon-globe.svg"
            alt=""
            width={14}
            height={14}
            className="shrink-0 opacity-85"
            data-sb="match-champ-icon"
            aria-hidden
          />
          <h3
            id={`champ-${championship.id}`}
            className="m-0 truncate text-sb-sm font-sb-semibold text-sb-text-primary"
          >
            {t(locale, championship.nameKey)}
          </h3>
        </div>
        {championship.isLive ? (
          <span className="text-sb-2xs font-sb-bold tracking-[0.04em] text-sb-live uppercase">
            {t(locale, "section.live")}
          </span>
        ) : null}
      </header>
      <div
        className={cn(
          "hidden border-b border-sb-border-subtle bg-sb-surface-panel px-sb-2 py-1 text-sb-2xs font-sb-medium text-sb-text-muted lg:grid",
          "gap-0.5",
          extendedMarkets
            ? "grid-cols-[minmax(0,1fr)_repeat(6,var(--sb-layout-odds-cell-width-compact))_var(--sb-layout-odds-more-width)]"
            : "grid-cols-[minmax(0,1fr)_repeat(3,var(--sb-layout-odds-cell-width))]",
        )}
        aria-hidden="true"
        data-sb="match-champ-markets-head"
      >
        <span className="min-w-0" />
        {headKeys.map((key) => (
          <span key={key} className="text-center">
            {key === "outcome.marketMore" ? "+5" : t(locale, key)}
          </span>
        ))}
      </div>
      <ul className="m-0 list-none p-0">
        {championship.events.map((event) => (
          <li key={event.id} className="last:[&_[data-sb=match-row]]:border-b-0">
            <EventRow locale={locale} event={event} />
          </li>
        ))}
      </ul>
    </section>
  );
}