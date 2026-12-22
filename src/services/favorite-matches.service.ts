import { favoriteMatchesRepository } from "@/repositories/favorite-matches.repository";
import {
  isFavoriteMatchesFeed,
  settleResource,
  type ResourceState,
} from "@/lib/ui-state";
import type { Locale } from "@/lib/locale";
import type { FavoriteMatchesFeed } from "@/types/sportbook";

export async function loadFavoriteMatchesResource(
  locale: Locale,
  previous?: ResourceState<FavoriteMatchesFeed> | null,
): Promise<ResourceState<FavoriteMatchesFeed>> {
  return settleResource(
    () => favoriteMatchesRepository.getFavoriteMatches(locale),
    (feed) => feed.items.length === 0,
    isFavoriteMatchesFeed,
    previous,
  );
}
