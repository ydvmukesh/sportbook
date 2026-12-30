"use client";

import { IconBrandAndroid, IconBrandApple, IconX } from "@tabler/icons-react";
import Image from "next/image";
import { useCallback, useState, useSyncExternalStore } from "react";
import { SbButton } from "@/components/ui/sb-button";
import { SbSegmentedTabs } from "@/components/ui/sb-segmented-tabs";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  getClientPromoDismissSnapshot,
  getServerPromoDismissSnapshot,
  persistMobileAppPromoDismissed,
  subscribeMobileAppPromoDismissed,
} from "@/lib/betting-panel-app-promo-storage";
import type {
  Locale,
  MobileAppPlatformId,
  BettingPanelMobileAppPromoFeed,
} from "@/types/sportbook";

type BettingPanelMobileAppWidgetProps = {
  locale: Locale;
  feed: BettingPanelMobileAppPromoFeed;
};

const PLATFORM_TABS: { id: MobileAppPlatformId; labelKey: string }[] = [
  { id: "android", labelKey: "bettingPanel.normal.mobileApp.androidTab" },
  { id: "ios", labelKey: "bettingPanel.normal.mobileApp.iosTab" },
];

/** P4.7 / P8.15 — reference download-apps-widget (Android / iOS tabs, QR, mock download). */
export function MobileAppWidget({
  locale,
  feed,
}: BettingPanelMobileAppWidgetProps) {
  const dismissSnapshot = useSyncExternalStore(
    subscribeMobileAppPromoDismissed,
    getClientPromoDismissSnapshot,
    getServerPromoDismissSnapshot,
  );
  const [platform, setPlatform] = useState<MobileAppPlatformId>("android");

  const active =
    feed.platforms.find((p) => p.id === platform) ?? feed.platforms[0];

  const handleClose = useCallback(() => {
    persistMobileAppPromoDismissed();
  }, []);

  if (!active) {
    return null;
  }
  // NEXT-002: null = pre-sync (SSR + first paint); true = dismissed; false = show.
  if (dismissSnapshot !== false) {
    return null;
  }

  return (
    <section
      data-region="betting-panel-mobile-app"
      aria-labelledby="sb-mobile-app-heading"
      className="flex flex-col overflow-hidden rounded-lg bg-border-list text-text-primary"
    >
      <header className="flex items-stretch bg-primary-hover p-0">
        <SbSegmentedTabs
          layout="flush"
          className="min-w-0 flex-1 px-0 pt-0"
          listClassName="[&_button]:normal-case [&_button]:tracking-normal [&_button]:rounded-none"
          ariaLabel={t(locale, "bettingPanel.normal.mobileApp.tabsLabel")}
          value={platform}
          onValueChange={(id) => setPlatform(id as MobileAppPlatformId)}
          items={PLATFORM_TABS.map((tab) => ({
            id: tab.id,
            tooltip: t(locale, tab.labelKey),
            label: (
              <>
                {tab.id === "android" ? (
                  <IconBrandAndroid className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
                ) : (
                  <IconBrandApple className="h-4 w-4 shrink-0" stroke={1.75} aria-hidden />
                )}
                <span>{t(locale, tab.labelKey)}</span>
              </>
            ),
          }))}
        />
        <button
          type="button"
          className={cn(
            "flex h-control min-h-control w-8 shrink-0 cursor-pointer items-center justify-center border-0 border-l border-rail-chrome-fg/10",
            "bg-primary-hover text-nav-toggle-text hover:bg-primary-emphasis hover:text-text-on-nav",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-cta",
          )}
          aria-label={t(locale, "bettingPanel.normal.mobileApp.close")}
          onClick={handleClose}
        >
          <IconX className="h-3.5 w-3.5" stroke={2} aria-hidden />
        </button>
      </header>
      <div className="flex items-end gap-2 px-2 pt-2 pb-0">
        <button
          type="button"
          className="relative shrink-0 cursor-pointer border-0 bg-transparent p-0"
          aria-label={t(locale, "bettingPanel.normal.mobileApp.qrHint")}
        >
          <Image
            src={feed.phoneIllustrationSrc}
            alt=""
            width={96}
            height={118}
            className="block h-auto w-24"
            aria-hidden
          />
          <Image
            src={active.qrImageSrc}
            alt=""
            width={52}
            height={52}
            className="absolute top-1/2 left-1/2 h-13 w-13 -translate-x-1/2 -translate-y-1/2 rounded-sm shadow-[var(--shadow-qr-thumb)]"
            aria-hidden
          />
        </button>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 pb-3 text-center">
          <a
            href={active.downloadHref}
            className="flex flex-col items-center gap-0.5 text-inherit no-underline hover:underline"
            onClick={(e) => e.preventDefault()}
          >
            <span className="text-sm font-extrabold tracking-tight text-nav-mid uppercase italic">
              {t(locale, "app.normal.brand")}
            </span>
            <h3
              id="sb-mobile-app-heading"
              className="m-0 text-sm font-bold leading-tight text-sidebar-menu-section-label uppercase"
            >
              {t(locale, "bettingPanel.normal.mobileApp.title")}
            </h3>
          </a>
          <SbButton
            href={active.downloadHref}
            variant="secondary"
            size="sm"
            className="w-full px-2.5 whitespace-nowrap"
            onClick={(e) => e.preventDefault()}
          >
            {platform === "android" ? (
              <>
                <IconBrandAndroid className="h-3.5 w-3.5 shrink-0" stroke={1.75} aria-hidden />
                <span>{t(locale, "bettingPanel.normal.mobileApp.freeDownload")}</span>
              </>
            ) : (
              <span className="uppercase">{t(locale, "bettingPanel.normal.mobileApp.iosInstructions")}</span>
            )}
          </SbButton>
        </div>
      </div>
    </section>
  );
}
