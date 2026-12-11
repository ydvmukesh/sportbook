import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale, SportEvent } from "@/types/sportbook";
import { EventActionBar } from "./event-action-bar";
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
  "grid grid-cols-[2.25rem_14px_minmax(0,1fr)_auto] items-center gap-sb-1 leading-[1.2]";

export function EventRow({ locale, event }: EventRowProps) {
  return (
    <article
      className={cn(
        "grid min-h-sb-match-row grid-cols-[minmax(0,1fr)_auto] items-center gap-sb-2",
        "border-b border-sb-border-list bg-sb-surface-main px-sb-2 py-sb-1",
      )}
      data-sb="match-row"
    >
      <div className="flex min-w-0 items-center gap-sb-1">
        <EventRowControls locale={locale} />
        <EventActionBar
          locale={locale}
          streamAvailable={event.streamAvailable}
          isLive={event.isLive}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className={teamLineClass}>
            {event.isLive ? (
              <span className="text-sb-xs font-sb-semibold text-sb-live tabular-nums">
                {event.liveMinute != null ? `${event.liveMinute}'` : t(locale, "section.live")}
              </span>
            ) : (
              <span className="text-sb-xs text-sb-text-muted tabular-nums">
                {formatKickoff(event.startTime, locale)}
              </span>
            )}
            {event.home.flagSrc ? (
              <TeamFlagIcon
                src={event.home.flagSrc}
                label={t(locale, event.home.nameKey)}
              />
            ) : (
              <span className="size-3.5" aria-hidden />
            )}
            <span className="truncate font-sb-medium text-sb-text-primary">
              {t(locale, event.home.nameKey)}
            </span>
            {event.score ? (
              <span className="text-sb-xs font-sb-semibold text-sb-text-primary tabular-nums">
                {event.score.home}
              </span>
            ) : null}
          </div>
          <div className={teamLineClass}>
            <span className="text-sb-xs text-sb-text-muted tabular-nums" aria-hidden />
            {event.away.flagSrc ? (
              <TeamFlagIcon
                src={event.away.flagSrc}
                label={t(locale, event.away.nameKey)}
              />
            ) : (
              <span className="size-3.5" aria-hidden />
            )}
            <span className="truncate font-sb-medium text-sb-text-primary">
              {t(locale, event.away.nameKey)}
            </span>
            {event.score ? (
              <span className="text-sb-xs font-sb-semibold text-sb-text-primary tabular-nums">
                {event.score.away}
              </span>
            ) : null}
          </div>
        </div>
      </div>
      <EventMarketsRow locale={locale} event={event} />
    </article>
  );
}