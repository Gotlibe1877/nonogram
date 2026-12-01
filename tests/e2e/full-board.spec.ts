import { expect, test } from "@playwright/test";
import { getMural } from "../../src/lib/murals";
import { wholeGivens } from "../../src/lib/mural-givens";

const GIVENS = new Set(wholeGivens("fuji").map((given) => given.index));

function solutionCells() {
  const mural = getMural("fuji")!;
  return mural.solution.flatMap((line) =>
    [...line].map((cell) => (cell === "#" ? 1 : 0)),
  );
}

test("на десктопе полная картина открывается и закрывается", async ({ page }) => {
  await page.goto("/mural/fuji/");

  const full = page.getByRole("button", { name: "Целиком" });
  await expect(full).toBeVisible();
  await full.click();

  const overlay = page.locator(".full-overlay");
  await expect(overlay).toBeVisible();
  await expect(page.locator(".full-card h2")).toHaveText("Целиком");
  await expect(page.locator("[data-full-cell]")).toHaveCount(2500);

  await page.locator(".full-card .win__close").click();
  await expect(overlay).toBeHidden();
});

test("подсказка мурала общая для сектора и полной картины", async ({ page }) => {
  await page.goto("/mural/fuji/");
  await page.getByRole("button", { name: "5 × 5" }).click();
  await page.locator('[data-mural-sector="9-3"]').click();

  const sectorHint = page.getByRole("button", { name: /Подсказка/ });
  await expect(sectorHint).toContainText("3/3");
  await sectorHint.click();
  await expect(sectorHint).toContainText("2/3");

  await page.keyboard.press("Escape");
  await expect(page.locator(".sector-overlay")).toBeHidden();

  await page.reload();
  await page.getByRole("button", { name: "Целиком" }).click();

  await expect(
    page.locator(".full-card").getByRole("button", { name: /Подсказка/ }),
  ).toContainText("2/3");
});

test("подсказка на полной картине открывает клетку", async ({ page }) => {
  await page.goto("/mural/fuji/");
  await page.getByRole("button", { name: "Целиком" }).click();

  const hint = page.locator(".full-card").getByRole("button", { name: /Подсказка/ });
  const before = await page.locator("[data-full-cell].is-on").count();

  await hint.click();
  await expect(hint).toContainText("2/3");
  await expect(page.locator("[data-full-cell].is-on")).toHaveCount(before + 1);
});

test("полная картина решается и открывает просмотр", async ({ page }) => {
  const mural = getMural("fuji")!;
  const cells = solutionCells();
  const target = cells.findIndex(
    (cell, index) => cell === 1 && !GIVENS.has(index),
  );

  expect(target).toBeGreaterThan(-1);
  cells[target] = 0;

  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(
        key,
        JSON.stringify({ cells: value, updatedAt: new Date().toISOString() }),
      );
    },
    ["nonogram:mural:fuji", cells] as [string, number[]],
  );

  await page.goto("/mural/fuji/");
  await page.getByRole("button", { name: "Целиком" }).click();
  await page.locator(`[data-full-cell="${target}"]`).click();

  const done = page.locator(".full-done");
  await expect(done).toContainText("Картина собрана");
  await done.getByRole("button", { name: "Смотреть картину" }).click();

  await expect(page.locator(".mural-viewer")).toBeVisible();
  expect(mural.solution.length).toBe(50);
});
