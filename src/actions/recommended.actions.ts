"use server";

import type { Locale } from "@/lib/locale";
import type { ResourceState } from "@/lib/ui-state";
import { loadRecommendedResource } from "@/services/recommended.service";
import type { RecommendedFeed } from "@/types/sportbook";

export async function retryRecommendedResource(
  locale: Locale,
  previous: ResourceState<RecommendedFeed> | null,
): Promise<ResourceState<RecommendedFeed>> {
  return loadRecommendedResource(locale, previous);
}