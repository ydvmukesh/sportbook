"use client";

import { useId } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbPopoverCard } from "@/components/ui/sb-popover-card";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

const STAKE_INPUT_CLASS =
  "h-control w-full rounded-md border border-bet-slip-divider bg-surface-main px-2.5 text-md text-text-primary outline-none focus-visible:border-nav-mid tabular-nums";

type StakeSettingsPanelProps = {
  locale: Locale;
  open: boolean;
  stakeStep: string;
  quickAmounts: [string, string, string];
  onStakeStepChange: (value: string) => void;
  onQuickAmountChange: (index: 0 | 1 | 2, value: string) => void;
  onClose: () => void;
  onExited: () => void;
  onSave: () => void;
  className?: string;
};

/** P8.36 — stake-row gear opens stake increment + quick-amount fields over the stake band. */
export function StakeSettingsPanel({
  locale,
  open,
  stakeStep,
  quickAmounts,
  onStakeStepChange,
  onQuickAmountChange,
  onClose,
  onExited,
  onSave,
  className,
}: StakeSettingsPanelProps) {
  const stepId = useId();
  const quickIds = [useId(), useId(), useId()] as const;

  return (
    <SbPopoverCard
      data-ui="bet-slip-stake-settings"
      open={open}
      onExited={onExited}
      title={t(locale, "betSlip.normal.stakeSettingsTitle")}
      onClose={onClose}
      closeLabel={t(locale, "betSlip.normal.baselineOddsClose")}
      className={className}
      footer={
        <SbButton
          type="button"
          variant="secondary"
          className="min-w-0 flex-1 uppercase"
          onClick={onSave}
        >
          {t(locale, "betSlip.normal.save")}
        </SbButton>
      }
    >
      <div className="mt-2 flex flex-col gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={stepId} className="text-sm text-nav-mid">
            {t(locale, "betSlip.normal.stakeIncrementLabel")}
          </label>
          <input
            id={stepId}
            type="text"
            inputMode="numeric"
            value={stakeStep}
            onChange={(event) => onStakeStepChange(event.target.value)}
            aria-label={t(locale, "betSlip.normal.stakeIncrementLabel")}
            className={STAKE_INPUT_CLASS}
          />
        </div>

        <div
          className="h-px w-full shrink-0 bg-bet-slip-divider"
          data-ui="bet-slip-stake-settings-divider"
          aria-hidden
        />

        <div className="flex flex-col gap-1">
          <span className="text-sm text-nav-mid">
            {t(locale, "betSlip.normal.stakeQuickAmountsLabel")}
          </span>
          <div className="flex flex-col gap-1">
            {quickAmounts.map((value, index) => (
              <input
                key={quickIds[index]}
                id={quickIds[index]}
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(event) =>
                  onQuickAmountChange(index as 0 | 1 | 2, event.target.value)
                }
                aria-label={`${t(locale, "betSlip.normal.stakeQuickAmountsLabel")} ${index + 1}`}
                className={STAKE_INPUT_CLASS}
              />
            ))}
          </div>
        </div>
      </div>
    </SbPopoverCard>
  );
}