import { ExpressDaySkeleton } from "@/components/dashboard/home-skeletons";
import type { ExpressDayFeed, Locale } from "@/types/sportbook";
import { ExpressDayPanel } from "./express-day-panel";

type ExpressDaySectionProps = {
  locale: Locale;
  feed: ExpressDayFeed;
  isLoading?: boolean;
};

export function ExpressDaySection({
  locale,
  feed,
  isLoading = false,
}: ExpressDaySectionProps) {
  if (isLoading) return <ExpressDaySkeleton locale={locale} />;
  return (
    <section className="mt-2" data-ui="express-panels" aria-label="Express day">
      <div
        className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2"
        data-ui="express-panels-grid"
      >
        {feed.panels.map((panel) => (
          <ExpressDayPanel key={panel.id} locale={locale} panel={panel} />
        ))}
      </div>
    </section>
  );
}