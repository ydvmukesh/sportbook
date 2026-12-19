import { SportbookShell } from "@/components/layout/sportbook-shell";
import { getHomePageData } from "@/services/home-page.service";

export default async function Home() {
  const data = await getHomePageData("en");
  return <SportbookShell data={data} />;
}
