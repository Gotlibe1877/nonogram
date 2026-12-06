import { expect, test } from "@playwright/test";

test("язык и тема переключаются и переживают перезагрузку", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Nonogram/);
  await expect(page.locator(".nav")).toContainText("Puzzles");

  await page.locator(".theme-btn").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.reload();
  await page.waitForLoadState("networkidle");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Nonogram/);
  await expect(page.locator(".nav")).toContainText("Puzzles");
});

test("заголовок вкладки головоломки переводится", async ({ page }) => {
  await page.goto("/puzzle/crane/");
  await expect(page).toHaveTitle(/Журавль/);

  await page.getByRole("button", { name: "EN" }).click();
  await expect(page).toHaveTitle(/Crane — Japanese crossword 10×10/);
});
