import type { ReactNode } from "react";
import { StatisticShell } from "@/components/statistic/statistic-shell";
import { DEFAULT_LOCALE, isSupportedLocale } from "@/lib/locale";
import { getStatisticFeed } from "@/repositories/statistic.repository";

export default async function StatisticLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = isSupportedLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const feed = await getStatisticFeed(locale);

  return (
    <StatisticShell locale={locale} feed={feed}>
      {children}
    </StatisticShell>
  );
}
