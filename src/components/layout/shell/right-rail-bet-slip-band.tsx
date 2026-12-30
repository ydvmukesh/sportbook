"use client";

import type { CSSProperties } from "react";
import { BetSlipPanel } from "@/components/bet-slip/bet-slip-panel";
import { RightRailFavoriteBetWidget } from "@/components/layout/betting-panel/right-rail-favorite-bet-widget";
import { RightRailRegistrationFooter } from "@/components/layout/betting-panel/right-rail-registration-footer";
import type { Locale, RightRailFavoriteBetsFeed } from "@/types/sportbook";

type CouponTab = "slip" | "myBets";

type RightRailBetSlipBandProps = {
  locale: Locale;
  favoriteBetsFeed?: RightRailFavoriteBetsFeed;
  hideTabs?: boolean;
  activeTab?: CouponTab;
  style?: CSSProperties;
  /** Tablet/mobile sheets may omit registration CTA when registration is elsewhere. */
  showRegistrationFooter?: boolean;
};

/** P8.8 band composer — shell owns layout chrome; bet-slip stays feature-pure (slot props). */
export function RightRailBetSlipBand({
  locale,
  favoriteBetsFeed,
  hideTabs,
  activeTab,
  style,
  showRegistrationFooter = true,
}: RightRailBetSlipBandProps) {
  return (
    <BetSlipPanel
      locale={locale}
      hideTabs={hideTabs}
      activeTab={activeTab}
      style={style}
      emptyChrome={
        favoriteBetsFeed ? (
          <RightRailFavoriteBetWidget
            locale={locale}
            feed={favoriteBetsFeed}
            embedded
          />
        ) : undefined
      }
      registrationFooter={
        showRegistrationFooter ? (
          <RightRailRegistrationFooter locale={locale} />
        ) : undefined
      }
    />
  );
}