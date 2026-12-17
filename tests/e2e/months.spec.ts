import { expect, test } from "@playwright/test";
import { formatRelease, groupMuralsByRelease } from "../../src/lib/mural-months";
import { murals } from "../../src/lib/murals";

test("коллекция сгруппирована по месяцам", async ({ page }) => {
  const groups = groupMuralsByRelease(murals);
  const latestGroup = groups[0];
  const olderGroup = groups[1];
  expect(olderGroup).toBeTruthy();

  await page.goto("/");

  const latest = page.locator(`[data-month="${latestGroup.release}"]`);
  const older = page.locator(`[data-month="${olderGroup.release}"]`);

  await expect(latest.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(older.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(older.locator(".mural-card").first()).toBeHidden();
  await expect(older.locator(".mural-month__title")).toHaveText(
    formatRelease(olderGroup.release, "ru"),
  );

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
  ).toContain(olderGroup.release);

  await page.reload();
  await expect(older.locator(".mural-month__head")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});
