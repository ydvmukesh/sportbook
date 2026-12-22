import { expect, test } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { buildLegacyLiveMatchPath } from "@/lib/sports-route";

const VALID_LIVE_MATCH_ID = "ind-sl-odi-2";
const UNKNOWN_MATCH_ID = "next-001-unknown-match-id";
const VALID_LIVE_MATCH_PATH =
  buildLegacyLiveMatchPath(VALID_LIVE_MATCH_ID, DEFAULT_LOCALE) ??
  `/${DEFAULT_LOCALE}/live/${VALID_LIVE_MATCH_ID}`;
const UNKNOWN_LIVE_MATCH_PATH = `/${DEFAULT_LOCALE}/live/${UNKNOWN_MATCH_ID}`;

test.describe("NEXT-001 error and not-found", () => {
  test("known live match route renders detail", async ({ page }) => {
    const response = await page.goto(VALID_LIVE_MATCH_PATH);
    expect(response?.status()).toBe(200);
    await expect(page.locator('[data-region="live-match-detail"]')).toBeVisible();
  });

  test("unknown live match returns HTTP 404 and not-found UI", async ({
    page,
    request,
  }) => {
    const apiResponse = await request.get(
      UNKNOWN_LIVE_MATCH_PATH,
      { maxRedirects: 0 },
    );
    expect(apiResponse.status()).toBe(404);

    await page.goto(UNKNOWN_LIVE_MATCH_PATH);
    await expect(page.locator('[data-ui="app-not-found"]')).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Page not found",
    );
    await expect(
      page.getByRole("link", { name: "Go to homepage" }),
    ).toBeVisible();
  });

  test("unsupported locale live match returns HTTP 404", async ({ request }) => {
    const response = await request.get(`/fr/live/${VALID_LIVE_MATCH_ID}`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(404);
  });

  test("unknown application URL returns HTTP 404", async ({ request }) => {
    const response = await request.get("/next-001-no-such-route", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(404);
  });

  test("not-found screen exposes recovery navigation", async ({ page }) => {
    await page.goto("/next-001-no-such-route");
    const homeLink = page.getByRole("link", { name: "Go to homepage" });
    await expect(homeLink).toBeVisible();
    await Promise.all([
      page.waitForURL((url) => url.pathname === "/", { timeout: 15_000 }),
      homeLink.click(),
    ]);
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("app error boundary module is present and client-scoped", () => {
    const errorPath = path.join(process.cwd(), "src/app/error.tsx");
    const source = fs.readFileSync(errorPath, "utf8");
    expect(source).toContain('"use client"');
    expect(source).toContain("data-ui=\"app-error\"");
    expect(source).not.toMatch(/error\.message|error\.stack/);
  });
});