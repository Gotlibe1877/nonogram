import { expect, test } from "@playwright/test";

test("подсказки: запас, таймер и восстановление", async ({ page }) => {
  await page.goto("/puzzle/lantern/");

  const hint = page.locator("[data-hint]");
  const stock = page.locator(".puzzle__stats dd").nth(2);
  const timer = page.locator(".hint-timer");

  await expect(hint).toBeEnabled();
  await expect(stock).toHaveText("3 / 3");
  await expect(timer).toHaveCount(0);

  await hint.click();

  await expect(page.locator(".board__cell.is-on")).toHaveCount(1);
  await expect(stock).toHaveText("2 / 3");
  await expect(timer).toContainText("+1");
  await expect(hint).toBeEnabled();

  await page.waitForTimeout(600);
  await page.reload();

  await expect(stock).toHaveText("2 / 3");
  await expect(timer).toBeVisible();
  await expect(page.locator(".board__cell.is-on")).toHaveCount(1);

  await page.evaluate(() => {
    localStorage.setItem(
      "nonogram:hints:lantern",
      JSON.stringify({
        available: 0,
        nextAt: Date.now() + 30 * 60 * 1000,
        used: 3,
      }),
    );
  });
  await page.reload();

  await expect(stock).toHaveText("0 / 3");
  await expect(hint).toBeDisabled();
  await expect(hint).toHaveText("Нет подсказок");

  await page.evaluate(() => {
    localStorage.setItem(
      "nonogram:hints:lantern",
      JSON.stringify({
        available: 0,
        nextAt: Date.now() - 1000,
        used: 3,
      }),
    );
  });
  await page.reload();

  await expect(stock).toHaveText("1 / 3");
  await expect(hint).toBeEnabled();
});
