import Image from "next/image";
import { cn } from "@/lib/cn";
import type { Locale } from "@/types/sportbook";
import { t } from "@/lib/i18n";

type EventActionBarProps = {
  locale: Locale;
  streamAvailable?: boolean;
  isLive?: boolean;
};

type ActionIcon = {
  src: string;
  labelKey: string;
  accent?: boolean;
};

const actionBtnClass =
  "flex size-5 cursor-default items-center justify-center border-0 bg-surface-panel p-0 text-text-muted rounded-sm";

/** P5.5 — reference dashboard-game-action-bar (authorized SVG icons). */
export function EventActionBar({
  locale,
  streamAvailable,
  isLive,
}: EventActionBarProps) {
  const showStreamGroup = Boolean(streamAvailable && isLive);

  const streamActions: ActionIcon[] = [
    { src: "/assets/ui/match-icon-stream.svg", labelKey: "match.normal.stream", accent: true },
    { src: "/assets/ui/match-icon-field-zone.svg", labelKey: "match.normal.fieldZone" },
  ];

  const insightActions: ActionIcon[] = [
    { src: "/assets/ui/match-icon-stats.svg", labelKey: "match.normal.stats" },
    { src: "/assets/ui/match-icon-coef-graph.svg", labelKey: "match.normal.coefGraph" },
    { src: "/assets/ui/match-icon-tour-table.svg", labelKey: "match.normal.tourTable" },
  ];

  return (
    <div
      className="hidden w-[var(--layout-match-action-width)] shrink-0 items-start gap-0.5 lg:flex"
      data-region="match-action-bar"
    >
      {showStreamGroup ? (
        <div className="flex flex-col gap-0.5">
          {streamActions.map((action) => (
            <ActionButton key={action.labelKey} locale={locale} action={action} />
          ))}
        </div>
      ) : null}
      <div className="flex flex-col gap-0.5">
        {insightActions.map((action) => (
          <ActionButton key={action.labelKey} locale={locale} action={action} />
        ))}
      </div>
    </div>
  );
}

function ActionButton({
  locale,
  action,
}: {
  locale: Locale;
  action: ActionIcon;
}) {
  return (
    <button
      type="button"
      className={actionBtnClass}
      tabIndex={-1}
      aria-label={t(locale, action.labelKey)}
    >
      <Image
        src={action.src}
        alt=""
        width={16}
        height={16}
        className={cn(
          "opacity-75",
          action.accent &&
            "opacity-100 [filter:brightness(0)_saturate(100%)_invert(54%)_sepia(79%)_saturate(467%)_hue-rotate(88deg)_brightness(93%)_contrast(92%)]",
        )}
        aria-hidden
      />
    </button>
  );
}