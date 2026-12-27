import type { ReactNode } from "react";
import { EventMarketsDataProvider } from "@/components/dashboard/event-markets-data-provider";
import { SportbookShell } from "@/components/layout/sportbook-shell";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { getBettingShellData } from "@/services/home-page.service";

export default async function BettingLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Parent layouts do not receive child `[locale]` params.
  // Homepage `/` has no locale segment, so the shared shell uses the default locale.
  const data = await getBettingShellData(DEFAULT_LOCALE);
  return (
    <SportbookShell
      data={data}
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
