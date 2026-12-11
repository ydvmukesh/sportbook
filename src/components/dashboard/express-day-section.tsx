import type { ExpressDayFeed, Locale } from "@/types/sportbook";
import { ExpressDayPanelCard } from "./express-day-panel";

type ExpressDaySectionProps = {
  locale: Locale;
  feed: ExpressDayFeed;
};

export function ExpressDaySection({ locale, feed }: ExpressDaySectionProps) {
  return (
    <section className="mt-sb-3" data-sb="express-panels" aria-label="Express day">
      <div
        className="grid grid-cols-1 gap-sb-2 lg:grid-cols-2 lg:gap-sb-3"
        data-sb="express-panels-grid"
      >
        {feed.panels.map((panel) => (
          <ExpressDayPanelCard key={panel.id} locale={locale} panel={panel} />
        ))}
      </div>
    </section>
  );
}