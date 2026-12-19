import {
  IconChartBar,
  IconChevronDown,
  IconList,
  IconPlayerPlay,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportEvent } from "@/types/sportbook";
import { EventRowControls } from "./event-row-controls";
import { EventMarketsRow } from "./event-markets-row";
import { TeamFlagIcon } from "./team-flag-icon";

type EventRowProps = {
  locale: Locale;
  event: SportEvent;
};

function formatKickoff(iso: string, locale: Locale): string {
  const d = new Date(iso);
  return d.toLocaleTimeString(locale === "en" ? "en-GB" : locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const teamLineClass =
  "grid grid-cols-[14px_minmax(0,1fr)_auto] items-center gap-1.5 leading-[1.25]";

export function EventRow({ locale, event }: EventRowProps) {
  return (
    <article
      className={cn(
        "grid min-h-match-row grid-cols-[minmax(0,1fr)_auto] items-center gap-0",
        "border-b border-border-list bg-surface-main px-3 py-1.5",
      )}
      data-ui="match-row"
    >
      <div className="flex min-w-0 flex-col gap-1 pr-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="shrink-0 border-r border-border-list pr-2">
            <EventRowControls locale={locale} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className={teamLineClass}>
              {event.home.flagSrc ? (
                <TeamFlagIcon
                  src={event.home.flagSrc}
                  label={t(locale, event.home.nameKey)}
                />
              ) : (
                <span className="size-3.5" aria-hidden />
              )}
              <span className="truncate text-md font-normal text-text-primary">
                {t(locale, event.home.nameKey)}
              </span>
              {event.score ? (
                <span className="text-sm font-semibold text-text-primary tabular-nums">
                  {event.score.home}
                </span>
              ) : null}
            </div>
            <div className={teamLineClass}>
              {event.away.flagSrc ? (
                <TeamFlagIcon
                  src={event.away.flagSrc}
                  label={t(locale, event.away.nameKey)}
                />
              ) : (
                <span className="size-3.5" aria-hidden />
              )}
              <span className="truncate text-md font-normal text-text-primary">
                {t(locale, event.away.nameKey)}
              </span>
              {event.score ? (
                <span className="text-sm font-semibold text-text-primary tabular-nums">
                  {event.score.away}
                </span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 text-xs text-text-primary">
          <div className="flex min-w-0 items-center gap-1.5">
            <span>
              {event.isLive
                ? "Event in progress"
                : formatKickoff(event.startTime, locale)}
            </span>
            {event.isLive ? (
              <span className="inline-flex items-center gap-1 text-text-primary/80" aria-hidden>
                {event.streamAvailable ? (
                  <IconPlayerPlay className="size-3.5 text-nav-mid" stroke={1.75} />
                ) : null}
                <IconChartBar className="size-3.5" stroke={1.75} />
                <IconTrendingUp className="size-3.5" stroke={1.75} />
                <IconList className="size-3.5" stroke={1.75} />
                <IconUsers className="size-3.5" stroke={1.75} />
              </span>
            ) : null}
          </div>
          <IconChevronDown className="size-3.5 shrink-0 text-nav-mid" stroke={2} aria-hidden />
        </div>
      </div>
      <EventMarketsRow locale={locale} event={event} />
    </article>
  );
}