import {
  isRecommendedFeed,
  settleResource,
  type ResourceState,
} from "@/lib/ui-state";
import type { Locale } from "@/lib/locale";
import { recommendedRepository } from "@/repositories/recommended.repository";
import type { RecommendedFeed } from "@/types/sportbook";

export async function loadRecommendedResource(
  locale: Locale,
  previous?: ResourceState<RecommendedFeed> | null,
): Promise<ResourceState<RecommendedFeed>> {
  return settleResource(
    () => recommendedRepository.getRecommended(locale),
    (feed) => feed.items.length === 0,
    isRecommendedFeed,
    previous,
  );
}