import {
  IconChartBar,
  IconPlayerPlay,
  IconSoccerField,
  IconTable,
  IconTrendingUp,
} from "@tabler/icons-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import type { Locale } from "@/types/sportbook";
import { t } from "@/lib/i18n";

type EventActionBarProps = {
  locale: Locale;
  streamAvailable?: boolean;
  isLive?: boolean;
};

type ActionIcon = {
  Icon: ComponentType<{ className?: string; stroke?: number; "aria-hidden"?: boolean }>;
  labelKey: string;
  accent?: boolean;
};

const actionBtnClass =
  "flex size-5 cursor-default items-center justify-center border-0 bg-surface-panel p-0 text-text-muted rounded-sm";

/** P5.5 — reference dashboard-game-action-bar (Tabler icons). */
export function EventActionBar({
  locale,
  streamAvailable,
  isLive,
}: EventActionBarProps) {
  const showStreamGroup = Boolean(streamAvailable && isLive);

  const streamActions: ActionIcon[] = [
    { Icon: IconPlayerPlay, labelKey: "match.normal.stream", accent: true },
    { Icon: IconSoccerField, labelKey: "match.normal.fieldZone" },
  ];

  const insightActions: ActionIcon[] = [
    { Icon: IconChartBar, labelKey: "match.normal.stats" },
    { Icon: IconTrendingUp, labelKey: "match.normal.coefGraph" },
    { Icon: IconTable, labelKey: "match.normal.tourTable" },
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
  const { Icon } = action;
  return (
    <button
      type="button"
      className={actionBtnClass}
      tabIndex={-1}
      aria-label={t(locale, action.labelKey)}
    >
      <Icon
        className={cn(
          "h-3.5 w-3.5",
          action.accent ? "text-accent-cta" : "opacity-75",
        )}
        stroke={1.75}
        aria-hidden
      />
    </button>
  );
}