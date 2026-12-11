import type { HomeHeroFeed, Locale } from "@/types/sportbook";
import { GameCardsStrip } from "./game-cards-strip";
import { HeroCarousel } from "./hero-carousel";

type HomeHeroBlockProps = {
  locale: Locale;
  feed: HomeHeroFeed;
};

export function HomeHeroBlock({ locale, feed }: HomeHeroBlockProps) {
  if (feed.heroes.length === 0) return null;

  return (
    <div className="mb-3" data-ui="main-hero-region">
      <div className="mb-1" data-ui="main-hero">
        <HeroCarousel locale={locale} heroes={feed.heroes} />
      </div>
      <GameCardsStrip locale={locale} games={feed.games} />
    </div>
  );
}