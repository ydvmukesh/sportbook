"use client";

import { useState, type RefObject } from "react";
import { IconBell, IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { SbTooltip } from "@/components/a11y/sb-tooltip";
import { SbCheckbox } from "@/components/ui/sb-checkbox";
import { ToolbarDropdown } from "@/components/ui/toolbar-dropdown";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";

type EventMarketsNotificationsMenuProps = {
  locale: Locale;
  effectivePrematch: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onAuthRequired: () => void;
  menuRef: RefObject<HTMLDivElement | null>;
};

export function EventMarketsNotificationsMenu({
  locale,
  effectivePrematch,
  open,
  onToggleOpen,
  onClose,
  onAuthRequired,
  menuRef,
}: EventMarketsNotificationsMenuProps) {
  const [instantEnabled, setInstantEnabled] = useState(false);
  const [instantScore, setInstantScore] = useState(false);
  const [instantCorners, setInstantCorners] = useState(false);
  const [instantYellowCards, setInstantYellowCards] = useState(false);
  const [matchDetailsEnabled, setMatchDetailsEnabled] = useState(false);
  const [scoreNotification, setScoreNotification] = useState(false);
  const [matchCorners, setMatchCorners] = useState(false);
  const [matchYellowCards, setMatchYellowCards] = useState(false);

  const hasAnySelection =
    instantEnabled ||
    instantScore ||
    instantCorners ||
    instantYellowCards ||
    matchDetailsEnabled ||
    scoreNotification ||
    matchCorners ||
    matchYellowCards;

  return (
    <div ref={menuRef} className="relative">
      <SbTooltip
        content={t(locale, "match.normal.notificationSettings")}
        side="top"
        disableTooltip={open}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={t(locale, "match.normal.notificationSettings")}
          onClick={onToggleOpen}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-md border-0 px-1.5 transition-colors",
            open
              ? "bg-champ-head text-nav-mid"
              : "bg-transparent text-text-on-nav/80 hover:bg-champ-head hover:text-nav-mid",
          )}
        >
          <IconBell className="size-4" stroke={1.75} aria-hidden />
          {open ? (
            <IconChevronUp className="size-4 shrink-0" stroke={2} aria-hidden />
          ) : (
            <IconChevronDown className="size-4 shrink-0" stroke={2} aria-hidden />
          )}
        </button>
      </SbTooltip>
      {open ? (
        <ToolbarDropdown
          placement="below"
          maxHeightRem={20}
          align="right"
          showArrow
          dataUi="notification-settings-dropdown"
          className="w-64 p-3"
        >
          <div className="flex flex-col gap-3">
            {effectivePrematch ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-normal uppercase text-nav-mid">
                    {t(locale, "match.normal.instantNotifications")}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={instantEnabled}
                    aria-label={t(locale, "match.normal.instantNotifications")}
                    onClick={() => {
                      const next = !instantEnabled;
                      setInstantEnabled(next);
                      setInstantScore(next);
                      setInstantCorners(next);
                      setInstantYellowCards(next);
                    }}
                    className={cn(
                      "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
                      instantEnabled ? "bg-accent-cta" : "bg-sidebar-row-active",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-4 rounded-full transition-transform",
                        instantEnabled
                          ? "translate-x-4 bg-white"
                          : "translate-x-0 bg-nav-mid/60",
                      )}
                    />
                  </button>
                </div>
                <div className="flex flex-col gap-2 border-b border-border-list pb-3">
                  <SbCheckbox
                    checked={instantScore}
                    onChange={(checked) => {
                      setInstantScore(checked);
                      setInstantEnabled(
                        checked || instantCorners || instantYellowCards,
                      );
                    }}
                  >
                    {t(locale, "match.normal.score")}
                  </SbCheckbox>
                  <SbCheckbox
                    checked={instantCorners}
                    onChange={(checked) => {
                      setInstantCorners(checked);
                      setInstantEnabled(
                        instantScore || checked || instantYellowCards,
                      );
                    }}
                  >
                    {t(locale, "match.normal.corners")}
                  </SbCheckbox>
                  <SbCheckbox
                    checked={instantYellowCards}
                    onChange={(checked) => {
                      setInstantYellowCards(checked);
                      setInstantEnabled(
                        instantScore || instantCorners || checked,
                      );
                    }}
                  >
                    {t(locale, "match.normal.yellowCards")}
                  </SbCheckbox>
                </div>
              </>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-normal uppercase text-nav-mid">
                {t(locale, "match.normal.matchDetails")}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={matchDetailsEnabled}
                aria-label={t(locale, "match.normal.matchDetails")}
                onClick={() => {
                  const next = !matchDetailsEnabled;
                  setMatchDetailsEnabled(next);
                  setScoreNotification(next);
                  setMatchCorners(next);
                  setMatchYellowCards(next);
                }}
                className={cn(
                  "inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-0 p-0.5 transition-colors",
                  matchDetailsEnabled ? "bg-accent-cta" : "bg-sidebar-row-active",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-4 rounded-full transition-transform",
                    matchDetailsEnabled
                      ? "translate-x-4 bg-white"
                      : "translate-x-0 bg-nav-mid/60",
                  )}
                />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <SbCheckbox
                checked={scoreNotification}
                onChange={(checked) => {
                  setScoreNotification(checked);
                  setMatchDetailsEnabled(
                    checked || matchCorners || matchYellowCards,
                  );
                }}
              >
                {t(locale, "match.normal.score")}
              </SbCheckbox>
              {effectivePrematch ? (
                <>
                  <SbCheckbox
                    checked={matchCorners}
                    onChange={(checked) => {
                      setMatchCorners(checked);
                      setMatchDetailsEnabled(
                        scoreNotification || checked || matchYellowCards,
                      );
                    }}
                  >
                    {t(locale, "match.normal.corners")}
                  </SbCheckbox>
                  <SbCheckbox
                    checked={matchYellowCards}
                    onChange={(checked) => {
                      setMatchYellowCards(checked);
                      setMatchDetailsEnabled(
                        scoreNotification || matchCorners || checked,
                      );
                    }}
                  >
                    {t(locale, "match.normal.yellowCards")}
                  </SbCheckbox>
                </>
              ) : null}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!hasAnySelection}
                onClick={() => {
                  onClose();
                  onAuthRequired();
                }}
                className="h-control cursor-pointer rounded-md border-0 bg-accent-cta text-md font-medium uppercase text-text-on-nav transition-colors hover:bg-registration-submit-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t(locale, "common.normal.save")}
              </button>
              <button
                type="button"
                disabled={!hasAnySelection}
                onClick={() => {
                  setInstantEnabled(false);
                  setInstantScore(false);
                  setInstantCorners(false);
                  setInstantYellowCards(false);
                  setMatchDetailsEnabled(false);
                  setScoreNotification(false);
                  setMatchCorners(false);
                  setMatchYellowCards(false);
                }}
                className="h-control cursor-pointer rounded-md border-0 bg-sidebar-row-active text-md font-medium uppercase text-nav-mid transition-colors hover:bg-champ-head disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t(locale, "common.normal.clear")}
              </button>
            </div>
          </div>
        </ToolbarDropdown>
      ) : null}
    </div>
  );
}
