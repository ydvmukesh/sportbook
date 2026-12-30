import { RenderSportsSidebar } from "../../_render-sports-sidebar";

export default async function LiveSidebarPage({
  params,
}: {
  params: Promise<{ locale: string; segments?: string[] }>;
}) {
  const { locale } = await params;
  return <RenderSportsSidebar locale={locale} />;
}
