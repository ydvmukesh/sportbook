"use client";

import { IconDownload, IconUpload } from "@tabler/icons-react";
import { useState } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Locale } from "@/types/sportbook";
import { useBetSlip } from "./bet-slip-provider";

type BetSlipSaveLoadProps = {
  locale: Locale;
};

type SaveLoadTab = "save" | "load";

export function BetSlipSaveLoad({ locale }: BetSlipSaveLoadProps) {
  const {
    selections,
    savedSnapshot,
    saveSlipToStorage,
    loadSlipFromStorage,
  } = useBetSlip();
  const [activeTab, setActiveTab] = useState<SaveLoadTab>("save");
  const [slipCode, setSlipCode] = useState("");
  const [statusKey, setStatusKey] = useState<string | null>(null);

  function onSave() {
    if (!saveSlipToStorage()) {
      setStatusKey("betSlip.normal.saveNothing");
      return;
    }
    setStatusKey("betSlip.normal.saved");
  }

  function onLoad() {
    if (!loadSlipFromStorage()) {
      setStatusKey("betSlip.normal.loadMissing");
      return;
    }
    setStatusKey("betSlip.normal.loaded");
  }

  const canSave = selections.length > 0;
  const canLoad = Boolean(savedSnapshot?.selections.length) || slipCode.trim().length > 0;
  const isSaveTab = activeTab === "save";
  const actionDisabled = isSaveTab ? !canSave : !canLoad;

  return (
    <div
      data-ui="coupon-save-load"
      className="flex flex-col overflow-hidden rounded-lg bg-surface-main"
    >
      <SbSegmentedTabs
        layout="flush"
        className="shrink-0 px-0 pt-0"
        listClassName="[&_button]:normal-case [&_button]:tracking-normal"
        ariaLabel={t(locale, "betSlip.normal.saveLoadTabsLabel")}
        value={activeTab}
        onValueChange={(id) => {
          setActiveTab(id as SaveLoadTab);
          setStatusKey(null);
        }}
        items={[
          {
            id: "save",
            tabId: "sb-save-load-tab-save",
            panelId: "sb-save-load-panel-save",
            tooltip: t(locale, "betSlip.normal.save"),
            label: (
              <>
                <IconUpload className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
                <span>{t(locale, "betSlip.normal.save")}</span>
              </>
            ),
          },
          {
            id: "load",
            tabId: "sb-save-load-tab-load",
            panelId: "sb-save-load-panel-load",
            tooltip: t(locale, "betSlip.normal.load"),
            label: (
              <>
                <IconDownload className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
                <span>{t(locale, "betSlip.normal.load")}</span>
              </>
            ),
          },
        ]}
      />
      <div
        role="tabpanel"
        id={`sb-save-load-panel-${activeTab}`}
        aria-labelledby={`sb-save-load-tab-${activeTab}`}
        className="flex flex-col gap-2.5 p-3"
      >
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-md font-semibold text-nav-mid">
            {t(locale, isSaveTab ? "betSlip.normal.saveTitle" : "betSlip.normal.loadTitle")}
          </h3>
          <p className="m-0 text-sm leading-snug text-nav-mid">
            {t(
              locale,
              isSaveTab ? "betSlip.normal.saveDescription" : "betSlip.normal.loadDescription",
            )}
          </p>
        </div>
        {!isSaveTab ? (
          <input
            type="text"
            value={slipCode}
            onChange={(e) => setSlipCode(e.target.value)}
            placeholder={t(locale, "betSlip.normal.loadCodePlaceholder")}
            aria-label={t(locale, "betSlip.normal.loadCodePlaceholder")}
            className={cn(
              "h-control min-h-control w-full rounded-md border border-tooltip-border bg-surface-main px-2.5",
              "text-md text-text-primary placeholder:text-text-muted",
              "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent-cta",
            )}
          />
        ) : null}
        <SbButton
          type="button"
          variant="primary"
          disabled={actionDisabled}
          onClick={isSaveTab ? onSave : onLoad}
          className={cn(
            "w-full font-medium uppercase",
            actionDisabled &&
              "bg-border-list text-text-muted hover:bg-border-list disabled:opacity-100",
          )}
        >
          {t(locale, isSaveTab ? "betSlip.normal.save" : "betSlip.normal.load")}
        </SbButton>
        {statusKey ? (
          <p
            role="status"
            aria-live="polite"
            className="m-0 text-2xs leading-[1.35] text-accent-cta"
          >
            {t(locale, statusKey)}
          </p>
        ) : null}
      </div>
    </div>
  );
}