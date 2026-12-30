import { RenderSportsSidebar } from "./_render-sports-sidebar";

export default async function DefaultSidebar({
  params,
}: {
  params: Promise<{ locale?: string }>;
}) {
  const { locale } = await params;
  return <RenderSportsSidebar locale={locale} />;
}
