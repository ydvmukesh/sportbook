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
      className="flex min-h-express-panel flex-col overflow-hidden rounded-sm border border-border-subtle bg-surface-main"
      aria-label={t(locale, panel.titleKey)}
      data-ui="express-panel"
      data-kind={panel.kind}
    >
      <header className="grid min-h-9 grid-cols-[auto_1fr_auto] items-center gap-2 bg-express-toolbar px-2 py-1 text-text-on-nav">
        <div className="flex items-center gap-0.5" data-ui="express-stepper">
          <button
            type="button"
            className={stepperBtnClass}
            onClick={goPrevious}
            disabled={stepIndex <= 1}
            aria-label={t(locale, "expressDay.normal.stepperPrevious")}
          >
            <Image
              src="/assets/ui/express-angle-left.svg"
              alt=""
              width={8}
              height={14}
              aria-hidden
            />
          </button>
          <span className="inline-flex min-w-7 items-baseline justify-center gap-0 text-2xs tabular-nums">
            <span>{stepIndex}</span>
            <span className="opacity-70">/{panel.stepperTotal}</span>
          </span>
          <button
            type="button"
            className={stepperBtnClass}
            onClick={goNext}
            disabled={stepIndex >= panel.stepperTotal}
            aria-label={t(locale, "expressDay.normal.stepperNext")}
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
        <h2 className="m-0 min-w-0 text-center text-xs font-semibold leading-[1.2] text-inherit">
          {t(locale, panel.titleKey)}
        </h2>
        <button
          type="button"
          className="inline-flex cursor-pointer border-0 bg-transparent p-1 opacity-85 [filter:brightness(0)_invert(1)]"
          aria-label={t(locale, "expressDay.normal.dismissPanel")}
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
      <ul className="m-0 flex flex-1 list-none flex-col gap-px bg-express-surface p-1">
        {panel.legs.map((leg) => (
          <li
            key={`${leg.eventId}-${leg.outcomeId}`}
            className="flex flex-col gap-0.5 rounded-sm bg-surface-main px-2 py-1 text-xs"
          >
            <div className="grid grid-cols-[52px_1fr_auto] items-start gap-2">
              <div className="flex flex-col text-2xs leading-[1.25] text-nav-mid">
                <span>{leg.dateLine1}</span>
                <span>{leg.dateLine2}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="flex items-center gap-1 leading-[1.2] text-text-primary">
                  {leg.homeFlagSrc ? (
                    <Image
                      src={leg.homeFlagSrc}
                      alt=""
                      width={16}
                      height={16}
                      className="shrink-0 rounded-full"
                      data-ui="express-leg-crest"
                    />
                  ) : null}
                  <span>{t(locale, leg.homeNameKey)}</span>
                </div>
                <div className="flex items-center gap-1 leading-[1.2] text-text-primary">
                  {leg.awayFlagSrc ? (
                    <Image
                      src={leg.awayFlagSrc}
                      alt=""
                      width={16}
                      height={16}
                      className="shrink-0 rounded-full"
                      data-ui="express-leg-crest"
                    />
                  ) : null}
                  <span>{t(locale, leg.awayNameKey)}</span>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 min-w-[52px] rounded-sm px-2 py-1.5 text-center",
                  "text-xs font-semibold tabular-nums bg-express-surface",
                )}
              >
                {leg.odds.toFixed(3)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-2xs text-nav-mid">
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
              <span className="shrink-0 font-semibold text-text-primary">
                {t(locale, leg.marketLabelKey)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-px bg-express-surface p-1">
        {panel.bonusMultiplier != null ? (
          <div className="flex items-center justify-between rounded-sm bg-express-band px-2 py-2 text-xs text-text-primary">
            <span>{t(locale, "expressDay.normal.bonusFrom")}</span>
            <span className="font-bold tabular-nums">{panel.bonusMultiplier.toFixed(1)}</span>
          </div>
        ) : null}
        <div className="flex items-center justify-between rounded-sm bg-express-band px-2 py-2 text-xs text-text-primary">
          <span>{t(locale, "expressDay.normal.overallOdds")}</span>
          <span className="font-bold tabular-nums">{panel.combinedOdds.toFixed(3)}</span>
        </div>
      </div>
      <footer className="bg-surface-main p-2">
        <button
          type="button"
          onClick={addBundleToSlip}
          className={cn(
            "w-full cursor-pointer border-0 bg-accent-cta px-3 py-2.5",
            "text-xs font-bold tracking-[0.03em] text-white uppercase",
            "rounded-sm hover:brightness-105",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cta",
          )}
        >
          {t(locale, "expressDay.normal.addToBetSlip")}
        </button>
      </footer>
    </article>
  );
}