import { IconChevronDown, IconWorld } from "@tabler/icons-react";
import { SidebarSportIcon } from "@/components/layout/sidebar-sport-icon";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Championship, Locale } from "@/types/sportbook";
import { EventRow } from "./event-row";

type ChampionshipGroupProps = {
  locale: Locale;
  championship: Championship;
};

const SPORT_ICON_MAP: Record<string, string> = {
  cricket: "sports:66",
  football: "sports:1",
  basketball: "sports:3",
  tennis: "sports:4",
  esports: "sports:40",
  "ice-hockey": "sports:2",
  volleyball: "sports:6",
  "table-tennis": "sports:10",
  "horse-racing": "sports:44",
};

const MARKET_COLUMNS = [
  { id: "1", labelKey: "outcome.normal.market1", hasDropdown: false },
  { id: "x", labelKey: "outcome.normal.marketX", hasDropdown: true },
  { id: "2", labelKey: "outcome.normal.market2", hasDropdown: false },
  { id: "1x", labelKey: "outcome.normal.1x", hasDropdown: false },
  { id: "12", labelKey: "outcome.normal.12", hasDropdown: true },
  { id: "2x", labelKey: "outcome.normal.2x", hasDropdown: false },
  { id: "more", label: "+7", hasDropdown: false, isMore: true },
] as const;

export function ChampionshipGroup({
  locale,
  championship,
}: ChampionshipGroupProps) {
  const extendedMarkets = championship.events.some(
    (event) =>
      event.doubleChance != null || (event.extraMarketsCount ?? 0) > 0,
  );
  const columns = extendedMarkets
    ? MARKET_COLUMNS
    : MARKET_COLUMNS.slice(0, 3);

  return (
    <section
      className="overflow-hidden bg-surface-main"
      data-ui="match-champ"
      data-extended-markets={extendedMarkets ? "true" : "false"}
      aria-labelledby={`champ-${championship.id}`}
    >
      <header
        className="flex items-stretch justify-between gap-2 border-b border-border-list bg-champ-head px-3 transition-colors hover:bg-sidebar-subrow-hover"
        data-ui="match-champ-head"
      >
        <div className="flex min-w-0 items-center gap-1.5 py-2">
          <span data-ui="match-champ-icon" className="inline-flex shrink-0">
            <SidebarSportIcon
              token={SPORT_ICON_MAP[championship.sportId] ?? "sports:1"}
              className="size-4.5 text-nav-mid"
            />
          </span>
          <IconWorld className="size-4.5 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
          <h3
            id={`champ-${championship.id}`}
            className="m-0 truncate text-md text-text-primary"
          >
            {t(locale, championship.nameKey)}
          </h3>
        </div>
        <div
          className="hidden shrink-0 items-stretch text-xs font-normal text-text-primary lg:flex"
          aria-hidden="true"
          data-ui="match-champ-markets-head"
        >
          <div
            className={cn(
              "grid grid-cols-[repeat(3,72px)] gap-1.5 py-1.5 pl-2.5",
              extendedMarkets && "pr-2.5",
            )}
          >
            {columns.slice(0, 3).map((col) => (
              <span
                key={col.id}
                className="flex flex-col items-center justify-center text-center leading-tight"
              >
                <span>{"labelKey" in col ? t(locale, col.labelKey) : col.label}</span>
                {col.hasDropdown ? (
                  <span className="mt-0.5 inline-flex h-[13px] w-[17px] items-center justify-center rounded-full bg-scrollbar-thumb-hover text-white">
                    <IconChevronDown className="size-3" stroke={2.5} aria-hidden />
                  </span>
                ) : null}
              </span>
            ))}
          </div>
          {extendedMarkets ? (
            <>
              <div className="grid grid-cols-[repeat(3,72px)] gap-1.5 bg-white/25 px-2.5 py-1.5">
                {columns.slice(3, 6).map((col) => (
                  <span
                    key={col.id}
                    className="flex flex-col items-center justify-center text-center leading-tight"
                  >
                    <span>{"labelKey" in col ? t(locale, col.labelKey) : col.label}</span>
                    {col.hasDropdown ? (
                      <span className="mt-0.5 inline-flex h-[13px] w-[17px] items-center justify-center rounded-full bg-scrollbar-thumb-hover text-white">
                        <IconChevronDown className="size-3" stroke={2.5} aria-hidden />
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
              <span className="flex w-[52px] flex-col items-center justify-center pl-2 text-center leading-tight text-nav-mid">
                {"label" in columns[6] ? columns[6].label : ""}
              </span>
            </>
          ) : null}
        </div>
      </header>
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