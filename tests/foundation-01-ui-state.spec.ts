import { expect, test } from "@playwright/test";
import {
  registrationFailure,
  submitMockRegistration,
} from "@/lib/mock-registration-action";
import {
  classifyUnknownError,
  createActionGate,
  failedResource,
  isFavoriteMatchesFeed,
  loadingResource,
  settleResource,
  successResource,
} from "@/lib/ui-state";
import { loadHomePageData } from "@/services/home-page.service";
import { DEFAULT_LOCALE } from "@/lib/locale";
import type { FavoriteMatchesFeed } from "@/types/sportbook";

const SAMPLE_FEED: FavoriteMatchesFeed = {
  items: [
    {
      id: "fav-1",
      homeNameKey: "sidebar.normal.teamIndia",
      awayNameKey: "sidebar.normal.teamSriLanka",
    },
  ],
};

test.describe("FOUNDATION-01 UI state contracts", () => {
  test("loading settles to success or empty", async () => {
    expect(loadingResource<FavoriteMatchesFeed>().phase).toBe("loading");

    const success = await settleResource(
      async () => SAMPLE_FEED,
      (feed) => feed.items.length === 0,
      isFavoriteMatchesFeed,
    );
    expect(success).toMatchObject({ phase: "success", stale: false });

    const empty = await settleResource(
      async () => ({ items: [] }),
      (feed) => feed.items.length === 0,
      isFavoriteMatchesFeed,
    );
    expect(empty.phase).toBe("empty");
  });

  test("loading settles to error and retry can succeed", async () => {
    const failed = await settleResource<FavoriteMatchesFeed>(
      async () => {
        throw new Error("mock request failed");
      },
      (feed) => feed.items.length === 0,
      isFavoriteMatchesFeed,
    );
    expect(failed.phase).toBe("error");
    expect(failed.failure?.kind).toBe("request");

    const retried = await settleResource(
      async () => SAMPLE_FEED,
      (feed) => feed.items.length === 0,
      isFavoriteMatchesFeed,
      failed,
    );
    expect(retried.phase).toBe("success");
    expect(retried.data?.items).toHaveLength(1);
  });

  test("classifies network and invalid mock data", async () => {
    expect(classifyUnknownError(new TypeError("Failed to fetch")).kind).toBe(
      "network",
    );

    const invalid = await settleResource(
      async () => ({ items: null }) as unknown as FavoriteMatchesFeed,
      (feed) => feed.items.length === 0,
      isFavoriteMatchesFeed,
    );
    expect(invalid.phase).toBe("error");
    expect(invalid.failure?.kind).toBe("invalid");
  });

  test("refresh failure preserves last successful content as stale", async () => {
    const current = successResource(SAMPLE_FEED, (feed) => feed.items.length === 0);
    const refreshed = failedResource(
      { kind: "request", messageKey: "common.error.loadFailed" },
      current,
    );
    expect(refreshed.phase).toBe("success");
    expect(refreshed.stale).toBe(true);
    expect(refreshed.data?.items[0]?.id).toBe("fav-1");
    expect(refreshed.failure?.kind).toBe("refresh");
  });

  test("pending action gate skips duplicate submission", async () => {
    const gate = createActionGate();
    let release: (() => void) | undefined;
    const hold = new Promise<void>((resolve) => {
      release = resolve;
    });
    let runs = 0;

    const first = gate.run(async () => {
      runs += 1;
      await hold;
      return "ok";
    });
    const second = await gate.run(async () => {
      runs += 1;
      return "dup";
    });

    expect(second).toEqual({ started: false });
    release?.();
    await expect(first).resolves.toMatchObject({ started: true, ok: true });
    expect(runs).toBe(1);
  });

  test("mock registration succeeds immediately and maps request failure", async () => {
    await expect(submitMockRegistration()).resolves.toEqual({ ok: true });
    expect(registrationFailure(new Error("nope")).messageKey).toBe(
      "signup.error.generic",
    );
  });

  test("favorites failure does not block the rest of homepage data", async () => {
    const data = await loadHomePageData(DEFAULT_LOCALE, {
      loadFavoriteMatches: async () =>
        failedResource({
          kind: "request",
          messageKey: "common.error.loadFailed",
        }),
      loadRecommended: async (locale) => {
        const { loadRecommendedResource } = await import(
          "@/services/recommended.service"
        );
        return loadRecommendedResource(locale);
      },
    });

    expect(data.favoriteMatchesResource.phase).toBe("error");
    expect(data.favoriteMatches.items).toEqual([]);
    expect(data.recommendedResource.phase).toBe("success");
    expect(data.recommended.items.length).toBeGreaterThan(0);
    expect(data.dashboard.championships.length).toBeGreaterThan(0);
    expect(data.sportsMenu.top.length).toBeGreaterThan(0);
  });

  test("recommended failure does not block essential shell feeds", async () => {
    const data = await loadHomePageData(DEFAULT_LOCALE, {
      loadFavoriteMatches: async (locale) => {
        const { loadFavoriteMatchesResource } = await import(
          "@/services/favorite-matches.service"
        );
        return loadFavoriteMatchesResource(locale);
      },
      loadRecommended: async () =>
        failedResource({
          kind: "request",
          messageKey: "common.error.loadFailed",
        }),
    });

    expect(data.recommendedResource.phase).toBe("error");
    expect(data.recommended.items).toEqual([]);
    expect(data.favoriteMatchesResource.phase).not.toBe("error");
    expect(data.sportsMenu.top.length).toBeGreaterThan(0);
    expect(data.dashboard.championships.length).toBeGreaterThan(0);
  });
});

test.describe("FOUNDATION-01 representative UI", () => {
  test("homepage favorites empty copy and registration success still render", async ({
    page,
  }) => {
    await page.goto("/");

    const favorites = page.locator('[data-region="left-sidebar-favorites"]');
    await favorites.getByRole("button", { name: "Maximize" }).click();
    await expect(
      favorites.getByText(/to add the game to Favorites/i),
    ).toBeVisible();
    await expect(favorites.locator('[data-ui="favorite-matches-panel"]')).toHaveAttribute(
      "data-state",
      "empty",
    );

    await page
      .locator('[data-region="registration-widget"]')
      .getByRole("button", { name: "REGISTER" })
      .click();
    await expect(page.getByText("Registration saved (mock).")).toBeVisible();
  });
});
