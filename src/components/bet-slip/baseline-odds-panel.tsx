"use client";

import { IconTrash } from "@tabler/icons-react";
import { useId } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SbButton } from "@/components/ui/sb-button";
import { SbCheckbox } from "@/components/ui/sb-checkbox";
import { SbPopoverCard } from "@/components/ui/sb-popover-card";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type BaselineOddsPanelProps = {
  locale: Locale;
  /** `false` plays the exit animation, then calls `onExited`. */
  open: boolean;
  oddsValue: string;
  cancelOnScoreChange: boolean;
  onOddsValueChange: (value: string) => void;
  onCancelOnScoreChange: (value: boolean) => void;
  onClose: () => void;
  onExited: () => void;
  onSave: () => void;
  onClearSlip: () => void;
  className?: string;
};

/** P8.34 — overall-odds gear opens baseline odds over the stake band. */
export function BaselineOddsPanel({
  locale,
  open,
  oddsValue,
  cancelOnScoreChange,
  onOddsValueChange,
  onCancelOnScoreChange,
  onClose,
  onExited,
  onSave,
  onClearSlip,
  className,
}: BaselineOddsPanelProps) {
  const inputId = useId();

  return (
    <SbPopoverCard
      data-ui="bet-slip-baseline-odds"
      open={open}
      onExited={onExited}
      title={t(locale, "betSlip.normal.baselineOddsTitle")}
      info={t(locale, "betSlip.normal.baselineOddsInfo")}
      onClose={onClose}
      closeLabel={t(locale, "betSlip.normal.baselineOddsClose")}
      className={className}
      footer={
        <>
          <SbButton
            type="button"
            variant="secondary"
            className="min-w-0 flex-1 uppercase"
            onClick={onSave}
          >
            {t(locale, "betSlip.normal.save")}
          </SbButton>
          <SbTooltip
            content={t(locale, "betSlip.normal.deleteSelection")}
            side="top"
            align="end"
          >
            <button
              type="button"
              onClick={onClearSlip}
              aria-label={t(locale, "betSlip.normal.deleteSelection")}
              className={cn(
                "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-sidebar-row-active text-nav-mid transition-colors hover:bg-sidebar-row-hover",
              )}
            >
              <IconTrash className="size-3.5" stroke={1.75} aria-hidden />
            </button>
          </SbTooltip>
        </>
      }
    >
      <label htmlFor={inputId} className="mt-2 text-sm text-nav-mid">
        {t(locale, "betSlip.normal.setBaselineOdds")}
      </label>
      <input
        id={inputId}
        type="text"
        inputMode="decimal"
        value={oddsValue}
        onChange={(event) => onOddsValueChange(event.target.value)}
        aria-label={t(locale, "betSlip.normal.setBaselineOdds")}
        className="mt-1 h-control w-full rounded-md border border-bet-slip-divider bg-surface-main px-2.5 text-sm text-nav-mid outline-none focus-visible:border-nav-mid"
      />

      <div className="mt-3">
        <SbCheckbox checked={cancelOnScoreChange} onChange={onCancelOnScoreChange}>
          {t(locale, "betSlip.normal.cancelIfScoreChanges")}
        </SbCheckbox>
      </div>
    </SbPopoverCard>
  );
}
