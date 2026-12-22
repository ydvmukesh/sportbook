"use server";

import type { Locale } from "@/lib/locale";
import type { ResourceState } from "@/lib/ui-state";
import { loadFavoriteMatchesResource } from "@/services/favorite-matches.service";
import type { FavoriteMatchesFeed } from "@/types/sportbook";

/** Client retry path for favorites — keeps repositories/services off the client bundle. */
export async function retryFavoriteMatchesResource(
  locale: Locale,
  previous: ResourceState<FavoriteMatchesFeed> | null,
): Promise<ResourceState<FavoriteMatchesFeed>> {
  return loadFavoriteMatchesResource(locale, previous);
}