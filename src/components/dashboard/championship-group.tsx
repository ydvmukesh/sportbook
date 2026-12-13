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
  "outcome.normal.market1",
  "outcome.normal.marketX",
  "outcome.normal.market2",
  "outcome.normal.market1x",
  "outcome.normal.market12",
  "outcome.normal.market2x",
  "outcome.normal.marketMore",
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
    : (["outcome.normal.market1", "outcome.normal.marketX", "outcome.normal.market2"] as const);

  return (
    <section
      className="overflow-hidden rounded-sm border border-border-subtle bg-surface-main"
      data-ui="match-champ"
      data-extended-markets={extendedMarkets ? "true" : "false"}
      aria-labelledby={`champ-${championship.id}`}
    >
      <header
        className="flex items-center justify-between gap-2 border-b border-border-subtle bg-champ-head px-2 py-1.5"
        data-ui="match-champ-head"
      >
        <div className="flex min-w-0 items-center gap-1">
          <Image
            src="/assets/ui/match-icon-globe.svg"
            alt=""
            width={14}
            height={14}
            className="shrink-0 opacity-85"
            data-ui="match-champ-icon"
            aria-hidden
          />
          <h3
            id={`champ-${championship.id}`}
            className="m-0 truncate text-sm font-semibold text-text-primary"
          >
            {t(locale, championship.nameKey)}
          </h3>
        </div>
        {championship.isLive ? (
          <span className="text-2xs font-bold tracking-[0.04em] text-live uppercase">
            {t(locale, "section.normal.live")}
          </span>
        ) : null}
      </header>
      <div
        className={cn(
          "hidden border-b border-border-subtle bg-surface-panel px-2 py-1 text-2xs font-medium text-text-muted lg:grid",
          "gap-0.5",
          extendedMarkets
            ? "grid-cols-[minmax(0,1fr)_repeat(6,var(--layout-odds-cell-width-compact))_var(--layout-odds-more-width)]"
            : "grid-cols-[minmax(0,1fr)_repeat(3,var(--layout-odds-cell-width))]",
        )}
        aria-hidden="true"
        data-ui="match-champ-markets-head"
      >
        <span className="min-w-0" />
        {headKeys.map((key) => (
          <span key={key} className="text-center">
            {key === "outcome.normal.marketMore" ? "+5" : t(locale, key)}
          </span>
        ))}
      </div>
      <ul className="m-0 list-none p-0">
        {championship.events.map((event) => (
          <li key={event.id} className="last:[&_[data-ui=match-row]]:border-b-0">
            <EventRow locale={locale} event={event} />
          </li>
        ))}
      </ul>
    </section>
  );
}