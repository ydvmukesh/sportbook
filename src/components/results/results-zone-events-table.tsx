import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

export type ResultZoneEventItem = {
  num: number;
  time: string;
  team: 1 | 2;
  event: string;
};

export type ResultZoneHalfGroup = {
  halfLabel: string;
  events: ResultZoneEventItem[];
};

type ResultsZoneEventsTableProps = {
  locale: Locale;
  zoneEvents: ResultZoneHalfGroup[];
};

/** 4-column `1xZone` chronological event timeline grouped by match half. */
export function ResultsZoneEventsTable({
  locale,
  zoneEvents,
}: ResultsZoneEventsTableProps) {
  return (
    <div className="border-t border-l-2 border-border-list border-l-accent-cta text-sm text-text-primary">
      <div className="flex items-stretch border-b border-border-list bg-surface-main px-2.5 py-1.5 font-normal text-text-primary">
        <span className="w-10 shrink-0 border-r border-border-list pr-2 text-center">
          {t(locale, "results.normal.zoneColNum")}
        </span>
        <span className="w-28 shrink-0 border-r border-border-list px-2 text-center">
          {t(locale, "results.normal.zoneColTime")}
        </span>
        <span className="w-16 shrink-0 border-r border-border-list px-2 text-center">
          {t(locale, "results.normal.zoneColTeam")}
        </span>
        <span className="min-w-0 flex-1 pl-2.5">
          {t(locale, "results.normal.zoneColEvent")}
        </span>
      </div>
      {zoneEvents.map((half) => (
        <div key={half.halfLabel}>
          <div className="border-b border-border-list bg-sidebar-menu-section-band px-3 py-1.5 text-md text-text-primary">
            {half.halfLabel}
          </div>
          {half.events.map((ev) => (
            <div
              key={ev.num}
              className="flex items-stretch border-b border-border-list bg-surface-main px-2.5 py-1.5 text-md text-text-primary last:border-b-0 tabular-nums"
            >
              <span className="w-10 shrink-0 border-r border-border-list pr-2 text-center">
                {ev.num}
              </span>
              <span className="w-28 shrink-0 border-r border-border-list px-2 text-center">
                {ev.time}
              </span>
              <span className="w-16 shrink-0 border-r border-border-list px-2 text-center">
                {ev.team}
              </span>
              <span className="min-w-0 flex-1 pl-2.5">{ev.event}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
