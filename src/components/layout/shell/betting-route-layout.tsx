import type { ComponentProps, ReactNode } from "react";
import { EventMarketsDataProvider } from "@/components/dashboard/event-markets-data-provider";
import { SportbookShell } from "@/components/layout/shell/sportbook-shell";

type BettingShellData = ComponentProps<typeof SportbookShell>["data"];

export function BettingRouteLayout({
  data,
  children,
}: {
  data: BettingShellData;
  children: ReactNode;
}) {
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
