import { expect, test } from "@playwright/test";

test("обучение скрыто за вопросом и раскрывается", async ({ page }) => {
  await page.goto("/");

  const panel = page.locator("#training-panel");
  const checkbox = page.locator(".gate__input");

  await expect(page.getByText("Хочешь попробовать?")).toBeVisible();
  await expect(checkbox).not.toBeChecked();
  await expect(panel).toHaveAttribute("aria-hidden", "true");
  await expect(panel).toBeHidden();

  await page.locator(".gate").click();

  await expect(checkbox).toBeChecked();
  await expect(panel).toHaveAttribute("aria-hidden", "false");
  await expect(panel).toBeVisible();
  await expect(panel.locator(".card")).toHaveCount(6);
  await expect(panel.locator(".mural-card")).toHaveCount(0);

  await page.getByRole("button", { name: "8 × 8" }).click();
  await expect(panel.locator(".card")).toHaveCount(1);
  await expect(panel.locator(".card__name")).toContainText("Фонарь");
});

test("прямой заход на #training раскрывает обучение", async ({ page }) => {
  await page.goto("/#training");

  await expect(page.locator(".gate__input")).toBeChecked();
  await expect(page.locator("#training-panel")).toBeVisible();
});

test("коллекция идёт выше обучения", async ({ page }) => {
  await page.goto("/");

  const ordered = await page.evaluate(() => {
    const puzzles = document.querySelector("#puzzles")!;
    const how = document.querySelector("#how")!;
    return (
      puzzles.getBoundingClientRect().top + window.scrollY <
      how.getBoundingClientRect().top + window.scrollY
    );
  });

  expect(ordered).toBe(true);
  await expect(page.locator("#puzzles .mural-card").first()).toBeVisible();
});

test("пункт меню «Головоломки» ведёт к коллекции", async ({ page }) => {
  await page.goto("/");

  await page
    .locator(".nav")
    .getByRole("link", { name: "Головоломки" })
    .click();

  await expect(page).toHaveURL(/#puzzles$/);
  await expect(page.locator("#puzzles .mural-card").first()).toBeVisible();
});
