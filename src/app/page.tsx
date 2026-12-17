import { SportbookShell } from "@/components/layout/sportbook-shell";
import { getHomePageData } from "@/services/home-page.service";
import type { SidebarLoadState } from "@/types/sportbook";

type HomeProps = {
  searchParams?: Promise<{ sidebarState?: string }>;
};

const VALID_STATES = new Set<SidebarLoadState>(["loaded", "loading", "empty", "error"]);

export default async function Home({ searchParams }: HomeProps) {
  const params = searchParams ? await searchParams : undefined;
  const rawState = params?.sidebarState as SidebarLoadState | undefined;
  const sidebarState: SidebarLoadState =
    rawState && VALID_STATES.has(rawState) ? rawState : "loaded";

  const data = await getHomePageData("en");
  return <SportbookShell data={data} sidebarState={sidebarState} />;
}
