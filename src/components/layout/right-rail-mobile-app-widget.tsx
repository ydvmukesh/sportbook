"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import {
  persistMobileAppPromoDismissed,
  readMobileAppPromoDismissed,
} from "@/lib/right-rail-app-promo-storage";
import type {
  Locale,
  MobileAppPlatformId,
  RightRailMobileAppPromoFeed,
} from "@/types/sportbook";

type RightRailMobileAppWidgetProps = {
  locale: Locale;
  feed: RightRailMobileAppPromoFeed;
};

const PLATFORM_TABS: { id: MobileAppPlatformId; labelKey: string }[] = [
  { id: "android", labelKey: "rightRail.mobileApp.androidTab" },
  { id: "ios", labelKey: "rightRail.mobileApp.iosTab" },
];

/** P4.7 — reference download-apps-widget (Android / iOS tabs, QR, mock download). */
export function RightRailMobileAppWidget({
  locale,
  feed,
}: RightRailMobileAppWidgetProps) {
  const [dismissed, setDismissed] = useState(() => readMobileAppPromoDismissed());
  const [platform, setPlatform] = useState<MobileAppPlatformId>("android");

  const active =
    feed.platforms.find((p) => p.id === platform) ?? feed.platforms[0];

  const handleClose = useCallback(() => {
    persistMobileAppPromoDismissed();
    setDismissed(true);
  }, []);

  if (dismissed || !active) {
    return null;
  }

  return (
    <section
      data-sb-region="right-rail-mobile-app"
      aria-labelledby="sb-mobile-app-heading"
      className="flex flex-col overflow-hidden rounded-sb-md bg-sb-surface-main text-sb-text-primary"
    >
      <header className="flex items-stretch gap-sb-1 bg-sb-nav-mid p-sb-1">
        <MobileAppTabList
          locale={locale}
          platform={platform}
          onPlatformChange={setPlatform}
        />
        <button
          type="button"
          className={cn(
            "flex w-6 shrink-0 cursor-pointer items-center justify-center rounded-sb-sm border-0",
            "bg-sb-sidebar-surface hover:opacity-90",
            "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
          )}
          aria-label={t(locale, "rightRail.mobileApp.close")}
          onClick={handleClose}
        >
          <Image
            src="/assets/ui/icon-close-xs.svg"
            alt=""
            width={10}
            height={10}
            aria-hidden
          />
        </button>
      </header>
      <div className="flex items-center gap-sb-2 p-sb-2">
        <button
          type="button"
          className="relative shrink-0 cursor-pointer border-0 bg-transparent p-0"
          aria-label={t(locale, "rightRail.mobileApp.qrHint")}
        >
          <Image
            src={feed.phoneIllustrationSrc}
            alt=""
            width={80}
            height={118}
            className="block h-auto w-20"
            aria-hidden
          />
          <Image
            src={active.qrImageSrc}
            alt=""
            width={44}
            height={44}
            className="absolute right-0.5 bottom-3.5 h-11 w-11 rounded-sm shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
            aria-hidden
          />
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-sb-2">
          <a
            href={active.downloadHref}
            className="flex items-center gap-sb-1 text-inherit no-underline"
            onClick={(e) => e.preventDefault()}
          >
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-sb-sidebar-surface text-[9px] font-bold text-white"
              aria-hidden
            >
              {t(locale, "app.brand").charAt(0)}
            </span>
            <h3
              id="sb-mobile-app-heading"
              className="m-0 text-sb-xs font-bold leading-tight uppercase"
            >
              {t(locale, "rightRail.mobileApp.title")}
            </h3>
          </a>
          <a
            href={active.downloadHref}
            className={cn(
              "inline-flex w-fit items-center gap-sb-1 rounded-sb-full px-sb-2 py-sb-1",
              "text-sb-xs text-white no-underline bg-sb-accent-cta hover:brightness-105",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sb-nav-deep",
            )}
            onClick={(e) => e.preventDefault()}
          >
            <Image
              src={
                platform === "android"
                  ? "/assets/ui/logo-android.svg"
                  : "/assets/ui/logo-apple.svg"
              }
              alt=""
              width={14}
              height={14}
              aria-hidden
            />
            <span>
              <span className="block text-[10px] leading-tight">
                {t(locale, "rightRail.mobileApp.freeDownload")}
              </span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

function MobileAppTabList({
  locale,
  platform,
  onPlatformChange,
}: {
  locale: Locale;
  platform: MobileAppPlatformId;
  onPlatformChange: (id: MobileAppPlatformId) => void;
}) {
  return (
    <div
      className="flex min-w-0 flex-1 gap-px"
      role="tablist"
      aria-label={t(locale, "rightRail.mobileApp.tabsLabel")}
    >
      {PLATFORM_TABS.map((tab) => {
        const selected = platform === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={cn(
              "flex min-h-7 flex-1 cursor-pointer items-center justify-center gap-sb-1 rounded-sb-sm border-0",
              "bg-transparent text-sb-text-on-nav text-sb-xs",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sb-accent-cta",
              selected && "bg-sb-nav-mid text-white",
            )}
            onClick={() => onPlatformChange(tab.id)}
          >
            <Image
              src={
                tab.id === "android"
                  ? "/assets/ui/logo-android.svg"
                  : "/assets/ui/logo-apple.svg"
              }
              alt=""
              width={14}
              height={14}
              aria-hidden
            />
            <span>{t(locale, tab.labelKey)}</span>
          </button>
        );
      })}
    </div>
  );
}