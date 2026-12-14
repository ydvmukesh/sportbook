"use client";

import { IconCricket, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useState } from "react";
import { useBetSlip } from "@/components/bet-slip/bet-slip-provider";
import { SbButton } from "@/components/ui/sb-button";
import { SbCarouselStepper } from "@/components/ui/sb-carousel-stepper";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { BetSelection, ExpressDayPanel, Locale } from "@/types/sportbook";

type ExpressDayPanelCardProps = {
  locale: Locale;
  panel: ExpressDayPanel;
};

function formatExpressOdds(odds: number): string {
  return Number(odds.toFixed(3)).toString();
}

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
    setStepIndex((value) => (value <= 1 ? panel.stepperTotal : value - 1));
  }

  function goNext() {
    setStepIndex((value) => (value >= panel.stepperTotal ? 1 : value + 1));
  }

  return (
    <article
      className="flex min-h-express-panel flex-col overflow-hidden rounded-lg bg-border-list"
      aria-label={t(locale, panel.titleKey)}
      data-ui="express-panel"
      data-kind={panel.kind}
    >
      <header className="flex min-h-9 items-center justify-between gap-2 bg-primary px-2.5 py-1.5 text-text-on-nav">
        <div className="flex min-w-0 items-center gap-2">
          <SbCarouselStepper
            locale={locale}
            current={stepIndex}
            total={panel.stepperTotal}
            onPrev={goPrevious}
            onNext={goNext}
            variant="onNav"
            data-ui="express-stepper"
          />
          <h2 className="m-0 min-w-0 truncate text-md font-medium leading-[1.2] text-inherit">
            {t(locale, panel.titleKey)}
          </h2>
        </div>
        <button
          type="button"
          className="inline-flex shrink-0 cursor-pointer border-0 bg-transparent p-1 text-text-on-nav opacity-85 hover:opacity-100"
          aria-label={t(locale, "expressDay.normal.dismissPanel")}
        >
          <IconX className="h-4 w-4" stroke={2} aria-hidden />
        </button>
      </header>
      <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-2">
        {panel.legs.map((leg) => (
          <li
            key={`${leg.eventId}-${leg.outcomeId}`}
            className="flex flex-col gap-1.5 rounded-md bg-surface-main p-2.5 text-sm"
          >
            <div className="grid grid-cols-[44px_1fr_auto] items-start gap-2">
              <div className="flex flex-col text-sm leading-tight text-nav-mid">
                <span>{leg.dateLine1}</span>
                <span>{leg.dateLine2}</span>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center gap-1.5 leading-tight text-text-primary">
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
                  <span className="truncate text-md">{t(locale, leg.homeNameKey)}</span>
                </div>
                <div className="flex items-center gap-1.5 leading-tight text-text-primary">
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
                  <span className="truncate text-md">{t(locale, leg.awayNameKey)}</span>
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 min-w-[56px] rounded-md bg-border-list px-2.5 py-1.5 text-center",
                  "text-md font-medium text-text-primary tabular-nums",
                )}
              >
                {formatExpressOdds(leg.odds)}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2 text-sm text-nav-mid">
              <div className="flex min-w-0 items-start gap-1.5">
                <IconCricket className="mt-0.5 h-4 w-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
                <span className="leading-snug">{t(locale, leg.champMetaKey)}</span>
              </div>
              <span className="shrink-0 max-w-[48%] text-right leading-snug text-nav-mid">
                {t(locale, leg.marketLabelKey)}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2 px-2 pb-2">
        {panel.bonusMultiplier != null ? (
          <div className="flex items-center justify-between rounded-md bg-surface-main px-3 py-2.5 text-md text-text-primary">
            <span>{t(locale, "expressDay.normal.bonusFrom")}</span>
            <span className="font-bold tabular-nums">{panel.bonusMultiplier.toFixed(1)}</span>
          </div>
        ) : null}
        <div className="flex items-center justify-between rounded-md bg-surface-main px-3 py-2.5 text-md text-text-primary">
          <span>{t(locale, "expressDay.normal.overallOdds")}</span>
          <span className="font-bold tabular-nums">{formatExpressOdds(panel.combinedOdds)}</span>
        </div>
        <SbButton
          type="button"
          variant="secondary"
          onClick={addBundleToSlip}
          className="w-full rounded-md font-medium uppercase"
        >
          {t(locale, "expressDay.normal.addToBetSlip")}
        </SbButton>
      </div>
    </article>
  );
}
