import type { ExpressDayFeed, Locale } from "@/types/sportbook";
import { ExpressDayPanelCard } from "./express-day-panel";

type ExpressDaySectionProps = {
  locale: Locale;
  feed: ExpressDayFeed;
};

export function ExpressDaySection({ locale, feed }: ExpressDaySectionProps) {
  return (
    <section className="mt-2" data-ui="express-panels" aria-label="Express day">
      <div
        className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2"
        data-ui="express-panels-grid"
      >
        {feed.panels.map((panel) => (
          <ExpressDayPanelCard key={panel.id} locale={locale} panel={panel} />
        ))}
      </div>
    </section>
  );
}