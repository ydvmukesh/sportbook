import type { ReactNode } from "react";
import { BettingRouteLayout } from "@/components/layout/shell/betting-route-layout";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";
import { getBettingShellData } from "@/services/home-page.service";

export default async function LocalizedBettingLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const data = await getBettingShellData(locale);

  return <BettingRouteLayout data={data}>{children}</BettingRouteLayout>;
}
