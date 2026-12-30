import type { HomeHeroFeed, Locale } from "@/types/sportbook";
import { GameCardsStrip } from "./game-cards-strip";
import { HeroCarousel } from "./hero-carousel";
import { HomeHeroSkeleton } from "@/components/dashboard/home-skeletons";

type HomeHeroBlockProps = {
  locale: Locale;
  feed: HomeHeroFeed;
  isLoading?: boolean;
};

export function HomeHeroBlock({
  locale,
  feed,
  isLoading = false,
}: HomeHeroBlockProps) {
  if (isLoading) return <HomeHeroSkeleton locale={locale} />;
  if (feed.heroes.length === 0) return null;

  return (
    <div
      className="-mx-2 bg-page px-2 pb-2 md:-mx-3 md:px-3 md:pb-2.5 lg:mx-0 lg:px-0"
      data-ui="main-hero-region"
    >
      <div className="mb-2" data-ui="main-hero">
        <HeroCarousel locale={locale} heroes={feed.heroes} />
      </div>
      <GameCardsStrip locale={locale} games={feed.games} />
    </div>
  );
}