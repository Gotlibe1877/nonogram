import { expect, test } from "@playwright/test";
import { generatedMurals } from "../../src/lib/murals.generated";

test("мурал виден в разделе «Головоломки»", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#puzzles h2")).toHaveText("Головоломки");
  await expect(page.locator("#training-panel .mural-card")).toHaveCount(0);

  const card = page.locator(".mural-card").filter({ hasText: "富士" });
  await expect(card).toBeVisible();
  await expect(card).toContainText("50 × 50");
  await expect(card).toContainText("50 × 50");

  await card.click();
  await expect(page).toHaveURL(/\/mural\/fuji\/$/);
  await expect(page.locator("h1")).toContainText("富士");

  const empty = page.locator(".mural-tile.is-empty");
  await expect(empty).toHaveCount(2);
  await expect(empty.first()).toContainText("✓");
  await expect(empty.first()).toHaveAttribute(
    "aria-label",
    "Пустой сектор, решать нечего",
  );
});

test("сектор решается, прогресс переживает смену режима", async ({ page }) => {
  await page.goto("/mural/fuji/");

  await expect(page.locator(".mural__done")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Смотреть картину" }),
  ).toHaveCount(0);

  await page.getByRole("button", { name: "5 × 5" }).click();

  const tile = page.locator('[data-mural-sector="3-4"]');
  await expect(tile).toBeVisible();
  await tile.click();

  await expect(page.locator(".sector-overlay")).toBeVisible();
  await page.locator('[data-sector-cell="22"]').click();

  const done = page.locator(".sector-done");
  await expect(done).toContainText("Сектор решён");

  await done.getByRole("button", { name: "К картине" }).click();
  await expect(page.locator(".sector-overlay")).toBeHidden();
  await expect(page.locator('[data-mural-sector="3-4"]')).toHaveClass(/is-solved/);

  await page.reload();
  await page.getByRole("button", { name: "5 × 5" }).click();
  await expect(page.locator('[data-mural-sector="3-4"]')).toHaveClass(/is-solved/);

  // тот же участок в режиме 10×10: блок собран из одной решённой четвертинки
  await page.getByRole("button", { name: "10 × 10" }).click();
  const coarse = page.locator('[data-mural-sector="1-2"]');
  await expect(coarse).toHaveClass(/is-solved/);
  await expect(coarse.locator(".grid i.on")).toHaveCount(1);
});

test("собранная картина открывается в просмотре", async ({ page }) => {
  const fuji = generatedMurals.find((mural) => mural.id === "fuji")!;
  const cells = fuji.solution.flatMap((line) =>
    [...line].map((cell) => (cell === "#" ? 1 : 0)),
  );
  const ink = cells.filter((cell) => cell === 1).length;

  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, JSON.stringify({ cells: value }));
    },
    ["nonogram:mural:fuji", cells] as [string, number[]],
  );

  await page.goto("/mural/fuji/");

  const done = page.locator(".mural__done");
  await expect(done).toBeVisible();
  await expect(done).toContainText("Картина собрана");

  await done.getByRole("button", { name: "Смотреть картину" }).click();

  const viewer = page.locator(".mural-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer.locator(".mural-viewer__picture i.on")).toHaveCount(ink);

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
});

test("неоднозначный сектор содержит заблокированный фикс", async ({ page }) => {
  await page.goto("/mural/fuji/");
  await page.getByRole("button", { name: "5 × 5" }).click();
  await page.locator('[data-mural-sector="4-4"]').click();

  const given = page.locator('[data-sector-cell="0"]');
  await expect(given).toHaveClass(/is-given/);
  await expect(given).toHaveClass(/is-cross/);
  await expect(given).toBeDisabled();

  for (const index of [1, 6, 10]) {
    await page.locator(`[data-sector-cell="${index}"]`).click();
  }

  await expect(page.locator(".sector-done")).toBeVisible();
});
