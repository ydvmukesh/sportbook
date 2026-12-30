import type { ReactNode } from "react";
import { EventMarketsDataProvider } from "@/components/dashboard/event-markets-data-provider";
import { SportbookShell } from "@/components/layout/shell/sportbook-shell";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";
import { getBettingShellData } from "@/services/home-page.service";

export default async function LocalizedBettingLayout({
  children,
  sidebar,
  params,
}: {
  children: ReactNode;
  sidebar: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const data = await getBettingShellData(locale);

  return (
    <SportbookShell
      data={data}
      sidebar={sidebar}
      mainContent={
        <EventMarketsDataProvider
          data={data.eventMarkets}
          finishedStats={data.eventFinishedStats}
        >
          {children}
        </EventMarketsDataProvider>
      }
    />
  );
}
