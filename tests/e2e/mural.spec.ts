import { expect, test } from "@playwright/test";
import type { Cell } from "../../src/lib/game";
import { generatedMurals } from "../../src/lib/murals.generated";
import { buildSectors, getMural, sectorCrop } from "../../src/lib/murals";
import { sectorGivens } from "../../src/lib/mural-givens";

test("мурал виден в разделе «Головоломки»", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("#puzzles h2")).toHaveText("Головоломки");
  await expect(page.locator("#training-panel .mural-card")).toHaveCount(0);

  const card = page.locator('.mural-card__main[href="/mural/fuji/"]');
  await expect(card).toBeVisible();
  await expect(card).toContainText("130 × 130");

  await card.click();
  await expect(page).toHaveURL(/\/mural\/fuji\/$/);
  await expect(page.locator("h1")).toContainText("富士");

  const fuji = getMural("fuji")!;
  const emptyCells = Array<Cell>(fuji.width * fuji.height).fill(0);
  const emptyCount = buildSectors(fuji, 5, emptyCells)
    .flat()
    .filter((sector) => !sector.hasInk).length;

  await page.getByRole("button", { name: "5 × 5" }).click();
  const empty = page.locator(".mural-tile.is-empty");
  await expect(empty).toHaveCount(emptyCount);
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

  const tile = page.locator('[data-mural-sector="1-0"]');
  await expect(tile).toBeVisible();
  await tile.click();

  await expect(page.locator(".sector-overlay")).toBeVisible();
  await page.locator('[data-sector-cell="4"]').click();

  const done = page.locator(".sector-done");
  await expect(done).toContainText("Сектор решён");

  await done.getByRole("button", { name: "К картине" }).click();
  await expect(page.locator(".sector-overlay")).toBeHidden();
  await expect(page.locator('[data-mural-sector="1-0"]')).toHaveClass(/is-solved/);

  await page.reload();
  await page.getByRole("button", { name: "5 × 5" }).click();
  await expect(page.locator('[data-mural-sector="1-0"]')).toHaveClass(/is-solved/);

  // прогресс переехал в блок 10×10: одна клетка на своём месте
  await page.getByRole("button", { name: "10 × 10" }).click();
  const coarse = page.locator('[data-mural-sector="0-0"]');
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
  const fuji = getMural("fuji")!;
  let row = -1;
  let col = -1;
  let crop: string[] = [];
  let givens: ReturnType<typeof sectorGivens> = [];

  for (let r = 0; r < 26 && row < 0; r += 1) {
    for (let c = 0; c < 26; c += 1) {
      const sector = sectorCrop(fuji, 5, r, c);
      const sectorGivensList = sectorGivens("fuji", 5, r, c);
      const ink = sector
        .flatMap((line) => [...line])
        .filter((cell) => cell === "#").length;
      if (sectorGivensList.length > 0 && ink <= 8) {
        row = r;
        col = c;
        crop = sector;
        givens = sectorGivensList;
        break;
      }
    }
  }

  expect(row).toBeGreaterThanOrEqual(0);

  await page.goto("/mural/fuji/");
  await page.getByRole("button", { name: "5 × 5" }).click();
  await page.locator(`[data-mural-sector="${row}-${col}"]`).click();

  for (const given of givens) {
    const cell = page.locator(`[data-sector-cell="${given.index}"]`);
    await expect(cell).toHaveClass(/is-given/);
    await expect(cell).toBeDisabled();
  }

  const fixed = new Set(givens.map((given) => given.index));
  const ink = crop
    .flatMap((line, row) =>
      [...line].map((cell, col) => (cell === "#" ? row * 5 + col : -1)),
    )
    .filter((index) => index >= 0 && !fixed.has(index));

  for (const index of ink) {
    await page.locator(`[data-sector-cell="${index}"]`).click();
  }

  await expect(page.locator(".sector-done")).toBeVisible();
});

test("старый прогресс после замены картинки не загружается", async ({ page }) => {
  const bouquet = getMural("bouquet")!;
  const legacyCells = Array<Cell>(bouquet.width * bouquet.height).fill(1);

  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, JSON.stringify({ cells: value }));
    },
    ["nonogram:mural:bouquet", legacyCells] as const,
  );

  await page.goto("/mural/bouquet/");
  await expect(page.locator(".mural__progress")).toContainText(/0\s+из/);

  await page.waitForTimeout(700);

  const saved = await page.evaluate(() => {
    const raw = localStorage.getItem("nonogram:mural:bouquet");
    return raw ? (JSON.parse(raw) as {
      cells: number[];
      signature?: string;
      artVersion?: number;
    }) : null;
  });

  expect(saved?.signature).toBe(bouquet.signature);
  expect(saved?.artVersion).toBe(bouquet.artVersion);
  expect(saved?.cells.every((cell) => cell === 0)).toBe(true);
});

test("оценка хризантемами ставится, сбрасывается и не открывает картину", async ({
  page,
}) => {
  await page.goto("/");

  const link = page.locator('.mural-card__main[href="/mural/fuji/"]');
  const card = link.locator("..");
  const flowers = card.locator(".mural-rating").getByRole("radio");

  await expect(flowers).toHaveCount(5);
  await expect(page).toHaveURL(/\/$/);

  await flowers.nth(2).click();
  await expect(flowers.nth(2)).toHaveAttribute("aria-checked", "true");
  expect(
    await page.evaluate(() => localStorage.getItem("nonogram:rating:fuji")),
  ).toBe("3");
  await expect(page).toHaveURL(/\/$/);

  await page.reload();
  await expect(flowers.nth(2)).toHaveAttribute("aria-checked", "true");

  await flowers.nth(2).click();
  await expect(flowers.nth(0)).toHaveAttribute("aria-checked", "false");
  expect(
    await page.evaluate(() => localStorage.getItem("nonogram:rating:fuji")),
  ).toBeNull();
});
