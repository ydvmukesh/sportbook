"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { useState } from "react";
import { t } from "@/lib/i18n";
import type { BetSelection, ExpressDayPanel, Locale } from "@/types/sportbook";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";

type ExpressDayPanelCardProps = {
  locale: Locale;
  panel: ExpressDayPanel;
};

const stepperBtnClass = cn(
  "inline-flex cursor-pointer items-center justify-center border-0 bg-transparent p-1",
  "opacity-90 [filter:brightness(0)_invert(1)]",
  "disabled:cursor-default disabled:opacity-35",
);

export function ExpressDayPanelCard({ locale, panel }: ExpressDayPanelCardProps) {
  const { addSelections } = useBetSlip();
  const [stepIndex, setStepIndex] = useState(panel.stepperIndex);

  function addBundleToSlip() {
    const items: BetSelection[] = panel.legs.map((leg) => ({
      id: `${leg.eventId}-${leg.outcomeId}`,
      eventId: leg.eventId,
      homeNameKey: leg.homeNameKey,
      awayNameKey: leg.awayNameKey,
      outcomeLabelKey: leg.marketLabelKey,
      odds: leg.odds,
    }));
    addSelections(items);
  }

  function goPrevious() {
    setStepIndex((value) => Math.max(1, value - 1));
  }

  function goNext() {
    setStepIndex((value) => Math.min(panel.stepperTotal, value + 1));
  }

  return (
    <article
      className="flex min-h-sb-express-panel flex-col overflow-hidden rounded-sb-sm border border-sb-border-subtle bg-sb-surface-main"
      aria-label={t(locale, panel.titleKey)}
      data-sb="express-panel"
      data-sb-kind={panel.kind}
    >
      <header className="grid min-h-9 grid-cols-[auto_1fr_auto] items-center gap-sb-2 bg-[#163a5e] px-sb-2 py-1 text-sb-text-on-nav">
        <div className="flex items-center gap-0.5" data-sb="express-stepper">
          <button
            type="button"
            className={stepperBtnClass}
            onClick={goPrevious}
            disabled={stepIndex <= 1}
            aria-label={t(locale, "expressDay.stepperPrevious")}
          >
            <Image
              src="/assets/ui/express-angle-left.svg"
              alt=""
              width={8}
              height={14}
              aria-hidden
            />
          </button>
          <span className="inline-flex min-w-7 items-baseline justify-center gap-0 text-sb-2xs tabular-nums">
            <span>{stepIndex}</span>
            <span className="opacity-70">/{panel.stepperTotal}</span>
          </span>
          <button
            type="button"
            className={stepperBtnClass}
            onClick={goNext}
            disabled={stepIndex >= panel.stepperTotal}
            aria-label={t(locale, "expressDay.stepperNext")}
          >
            <Image
              src="/assets/ui/express-angle-right.svg"
              alt=""
              width={8}
              height={14}
              aria-hidden
            />
          </button>
        </div>
        <h2 className="m-0 min-w-0 text-center text-sb-xs font-sb-semibold leading-[1.2] text-inherit">
          {t(locale, panel.titleKey)}
        </h2>
        <button
          type="button"
          className="inline-flex cursor-pointer border-0 bg-transparent p-1 opacity-85 [filter:brightness(0)_invert(1)]"
          aria-label={t(locale, "expressDay.dismissPanel")}
        >
          <Image
            src="/assets/ui/express-times.svg"
            alt=""
            width={12}
            height={12}
            aria-hidden
          />
        </button>
      </header>
      <ul className="m-0 flex flex-1 list-none flex-col gap-px bg-[#e8eef3] p-sb-1">
        {panel.legs.map((leg) => (
          <li
            key={`${leg.eventId}-${leg.outcomeId}`}
            className="flex flex-col gap-0.5 rounded-sb-sm bg-sb-surface-main px-sb-2 py-sb-1 text-sb-xs"
          >
            <div className="grid grid-cols-[52px_1fr_auto] items-start gap-sb-2">
              <div className="flex flex-col text-sb-2xs leading-[1.25] text-[#276aa5]">
                <span>{leg.dateLine1}</span>
                <span>{leg.dateLine2}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex items-center gap-1 leading-[1.2] text-sb-text-primary">
                  {leg.homeFlagSrc ? (
                    <Image
                      src={leg.homeFlagSrc}
                      alt=""
                      width={16}
                      height={16}
                      className="shrink-0 rounded-full"
                      data-sb="express-leg-crest"
                    />
                  ) : null}
                  <span>{t(locale, leg.homeNameKey)}</span>
                </div>
                <div className="flex items-center gap-1 leading-[1.2] text-sb-text-primary">
                  {leg.awayFlagSrc ? (
                    <Image
                      src={leg.awayFlagSrc}
                      alt=""
                      width={16}
                      height={16}
                      className="shrink-0 rounded-full"
                      data-sb="express-leg-crest"
                    />
                  ) : null}
                  <span>{t(locale, leg.awayNameKey)}</span>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 min-w-[52px] rounded-sb-sm px-2 py-1.5 text-center",
                  "text-sb-xs font-sb-semibold tabular-nums bg-[#e8eef3]",
                )}
              >
                {leg.odds.toFixed(3)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-sb-2 text-sb-2xs text-[#276aa5]">
              <div className="flex min-w-0 items-center gap-1">
                <Image
                  src={leg.sportIconSrc}
                  alt=""
                  width={16}
                  height={16}
                  aria-hidden
                  className="shrink-0"
                />
                <span>{t(locale, leg.champMetaKey)}</span>
              </div>
              <span className="shrink-0 font-sb-semibold text-sb-text-primary">
                {t(locale, leg.marketLabelKey)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-px bg-[#e8eef3] p-sb-1">
        {panel.bonusMultiplier != null ? (
          <div className="flex items-center justify-between rounded-sb-sm bg-[#dce8f2] px-sb-2 py-2 text-sb-xs text-sb-text-primary">
            <span>{t(locale, "expressDay.bonusFrom")}</span>
            <span className="font-sb-bold tabular-nums">{panel.bonusMultiplier.toFixed(1)}</span>
          </div>
        ) : null}
        <div className="flex items-center justify-between rounded-sb-sm bg-[#dce8f2] px-sb-2 py-2 text-sb-xs text-sb-text-primary">
          <span>{t(locale, "expressDay.overallOdds")}</span>
          <span className="font-sb-bold tabular-nums">{panel.combinedOdds.toFixed(3)}</span>
        </div>
      </div>
      <footer className="bg-sb-surface-main p-sb-2">
        <button
          type="button"
          onClick={addBundleToSlip}
          className={cn(
            "w-full cursor-pointer border-0 bg-sb-accent-cta px-sb-3 py-2.5",
            "text-sb-xs font-sb-bold tracking-[0.03em] text-white uppercase",
            "rounded-sb-sm hover:brightness-105",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-accent-cta",
          )}
        >
          {t(locale, "expressDay.addToBetSlip")}
        </button>
      </footer>
    </article>
  );
}