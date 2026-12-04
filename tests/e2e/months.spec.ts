import { expect, test } from "@playwright/test";

test("коллекция сгруппирована по месяцам", async ({ page }) => {
  await page.goto("/");

  const latest = page.locator('[data-month="2026-12"]');
  const older = page.locator('[data-month="2026-11"]');

  await expect(latest.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(older.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(older.locator(".mural-card").first()).toBeHidden();
  await expect(older.locator(".mural-month__title")).toHaveText("Ноябрь 2026");

  await older.locator(".mural-month__head").click();
  await expect(older.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(older.locator(".mural-card").first()).toBeVisible();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("nonogram:mural-months"),
    ),
  ).toContain("2026-11");

  await page.reload();
  await expect(older.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
