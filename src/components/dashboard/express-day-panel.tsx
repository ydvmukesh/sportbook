"use client";

import { IconBallFootball, IconCricket, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useState } from "react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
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
  const { addSelection, addSelections, selections } = useBetSlip();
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
        <SbTooltip content={t(locale, "common.normal.delete")} side="top">
          <button
            type="button"
            className="inline-flex shrink-0 cursor-pointer border-0 bg-transparent p-1 text-text-on-nav opacity-85 hover:opacity-100"
            aria-label={t(locale, "expressDay.normal.dismissPanel")}
          >
            <IconX className="h-4 w-4" stroke={2.5} aria-hidden />
          </button>
        </SbTooltip>
      </header>
      <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-2">
        {panel.legs.map((leg) => {
          const selectionId = `${leg.eventId}-${leg.outcomeId}`;
          const isSelected = selections.some((s) => s.id === selectionId);
          const homeName = t(locale, leg.homeNameKey);
          const awayName = t(locale, leg.awayNameKey);
          const champMeta = t(locale, leg.champMetaKey);
          const marketLabel = t(locale, leg.marketLabelKey);

          return (
            <li
              key={selectionId}
              className="flex flex-col gap-1.5 rounded-md bg-surface-main p-2.5 text-sm"
            >
              <div className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-2">
                <div className="flex flex-col border-r border-border-list pr-2 text-sm leading-tight text-nav-mid">
                  <span>{leg.dateLine1}</span>
                  <span>{leg.dateLine2}</span>
                </div>
                <div className="group/teams flex min-w-0 cursor-pointer flex-col gap-1">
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
                    <span className="truncate text-md group-hover/teams:underline">
                      {homeName}
                    </span>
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
                    <span className="truncate text-md group-hover/teams:underline">
                      {awayName}
                    </span>
                  </div>
                </div>
                <SbTooltip content={marketLabel} side="top">
                  <button
                    type="button"
                    aria-label={`${homeName} ${t(locale, "match.normal.vs")} ${awayName}, ${marketLabel}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      addSelection({
                        id: selectionId,
                        eventId: leg.eventId,
                        homeNameKey: leg.homeNameKey,
                        awayNameKey: leg.awayNameKey,
                        outcomeLabelKey: leg.marketLabelKey,
                        odds: leg.odds,
                      })
                    }
                    className={cn(
                      "flex h-odds-cell min-w-[3.75rem] shrink-0 cursor-pointer items-center justify-center rounded-md border-0 px-2",
                      "text-sm font-medium text-odds-value tabular-nums",
                      "hover:bg-market-toggle-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
                      isSelected ? "bg-market-toggle-hover" : "bg-border-list",
                    )}
                  >
                    {formatExpressOdds(leg.odds)}
                  </button>
                </SbTooltip>
              </div>
              <div className="flex items-end justify-between gap-2 text-sm text-nav-mid">
                <SbTooltip content={champMeta} side="top">
                  <div className="flex min-w-0 cursor-pointer items-center gap-1.5 hover:underline">
                    {leg.sportIconSrc?.includes("cricket") ? (
                      <IconCricket className="h-4 w-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
                    ) : (
                      <IconBallFootball className="h-4 w-4 shrink-0 text-nav-mid" stroke={1.75} aria-hidden />
                    )}
                    <span className="leading-snug">{champMeta}</span>
                  </div>
                </SbTooltip>
                <SbTooltip content={marketLabel} side="top">
                  <span className="max-w-[48%] shrink-0 cursor-pointer text-right leading-snug text-nav-mid">
                    {marketLabel}
                  </span>
                </SbTooltip>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-2 px-2 pb-2">
        {panel.bonusMultiplier != null ? (
          <div className="flex items-center justify-between rounded-md bg-surface-main px-3 py-2.5 text-md">
            <span className="text-nav-mid">{t(locale, "expressDay.normal.bonusFrom")}</span>
            <span className="font-bold text-nav-mid tabular-nums">{panel.bonusMultiplier.toFixed(1)}</span>
          </div>
        ) : null}
        <div className="flex items-center justify-between rounded-md bg-surface-main px-3 py-2.5 text-md">
          <span className="text-nav-mid">{t(locale, "expressDay.normal.overallOdds")}</span>
          <span className="font-bold text-nav-mid tabular-nums">{formatExpressOdds(panel.combinedOdds)}</span>
        </div>
        <SbButton
          type="button"
          variant="secondary"
          onClick={addBundleToSlip}
          className="w-full font-medium uppercase"
        >
          {t(locale, "expressDay.normal.addToBetSlip")}
        </SbButton>
      </div>
    </article>
  );
}
