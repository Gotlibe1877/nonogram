import { expect, test } from "@playwright/test";
import type { Cell } from "../../src/lib/game";
import { sectorGivens } from "../../src/lib/mural-givens";
import { groupMuralsByRelease } from "../../src/lib/mural-months";
import {
  buildSectors,
  getMural,
  murals,
  sectorCrop,
  type Mural,
} from "../../src/lib/murals";

type SimpleSector = {
  mural: Mural;
  row: number;
  col: number;
  crop: string[];
  ink: number;
};

function emptyCells(mural: Mural) {
  return Array<Cell>(mural.width * mural.height).fill(0);
}

function inkCount(crop: string[]) {
  return crop
    .flatMap((line) => [...line])
    .filter((cell) => cell === "#").length;
}

/** Первый 5×5 без фиксов и с 1–4 клетками туши. */
function findSimpleSector(): SimpleSector {
  for (const mural of murals) {
    for (let row = 0; row < mural.height / 5; row += 1) {
      for (let col = 0; col < mural.width / 5; col += 1) {
        if (sectorGivens(mural.id, 5, row, col).length > 0) continue;

        const crop = sectorCrop(mural, 5, row, col);
        const ink = inkCount(crop);
        if (ink >= 1 && ink <= 4) return { mural, row, col, crop, ink };
      }
    }
  }

  throw new Error("нет простого сектора 5×5");
}

/** Первый 5×5 с фиксами в резерве — для проверки, что в игре их нет. */
function findAmbiguousSector() {
  for (const mural of murals) {
    for (let row = 0; row < mural.height / 5; row += 1) {
      for (let col = 0; col < mural.width / 5; col += 1) {
        if (sectorGivens(mural.id, 5, row, col).length === 0) continue;

        const crop = sectorCrop(mural, 5, row, col);
        if (inkCount(crop) <= 8) return { mural, row, col, crop };
      }
    }
  }

  throw new Error("нет сектора с фиксами");
}

function findMuralWithEmptySector() {
  return (
    murals.find((mural) =>
      buildSectors(mural, 5, emptyCells(mural))
        .flat()
        .some((sector) => !sector.hasInk),
    ) ?? murals[0]
  );
}

test("мурал виден в разделе «Головоломки»", async ({ page }) => {
  const mural = findMuralWithEmptySector();

  await page.goto("/");
  await expect(page.locator("#puzzles h2")).toHaveText("Головоломки");
  await expect(page.locator("#training-panel .mural-card")).toHaveCount(0);

  const month = page.locator(
    `[data-month="${mural.release}"] .mural-month__head`,
  );
  if ((await month.getAttribute("aria-expanded")) === "false") {
    await month.click();
  }

  const card = page.locator(
    `.mural-card__main[href$="/mural/${mural.id}/"]`,
  );
  await expect(card).toBeVisible();
  await expect(card).toContainText(`${mural.width} × ${mural.height}`);

  await card.click();
  await expect(page).toHaveURL(new RegExp(`/mural/${mural.id}/$`));
  await expect(page.locator("h1")).toContainText(mural.jp);

  const emptyCount = buildSectors(mural, 5, emptyCells(mural))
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
  const { mural, row, col, crop, ink } = findSimpleSector();

  await page.goto(`/mural/${mural.id}/`);
  await page.getByRole("button", { name: "5 × 5" }).click();

  const tile = page.locator(`[data-mural-sector="${row}-${col}"]`);
  await expect(tile).toBeVisible();
  await tile.click();

  await expect(page.locator(".sector-overlay")).toBeVisible();
  const inkIndexes = crop
    .flatMap((line, y) =>
      [...line].map((cell, x) => (cell === "#" ? y * 5 + x : -1)),
    )
    .filter((index) => index >= 0);

  for (const index of inkIndexes) {
    await page.locator(`[data-sector-cell="${index}"]`).click();
  }

  const done = page.locator(".sector-done");
  await expect(done).toContainText("Сектор решён");

  await done.getByRole("button", { name: "К картине" }).click();
  await expect(page.locator(".sector-overlay")).toBeHidden();
  await expect(
    page.locator(`[data-mural-sector="${row}-${col}"]`),
  ).toHaveClass(/is-solved/);

  await page.reload();
  await page.getByRole("button", { name: "5 × 5" }).click();
  await expect(
    page.locator(`[data-mural-sector="${row}-${col}"]`),
  ).toHaveClass(/is-solved/);

  // прогресс переехал в блок 10×10: столько же клеток на своём месте
  await page.getByRole("button", { name: "10 × 10" }).click();
  const coarse = page.locator(
    `[data-mural-sector="${Math.floor(row / 2)}-${Math.floor(col / 2)}"]`,
  );
  await expect(coarse.locator(".grid i.on")).toHaveCount(ink);
});

test("собранная картина открывается в просмотре", async ({ page }) => {
  const { mural } = findSimpleSector();
  const cells = mural.solution.flatMap((line) =>
    [...line].map((cell) => (cell === "#" ? 1 : 0)),
  );
  const ink = cells.filter((cell) => cell === 1).length;

  await page.addInitScript(
    ([key, value, signature, artVersion]) => {
      localStorage.setItem(
        key,
        JSON.stringify({ cells: value, signature, artVersion }),
      );
    },
    ["nonogram:mural:" + mural.id, cells, mural.signature, mural.artVersion] as const,
  );

  await page.goto(`/mural/${mural.id}/`);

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

test("неоднозначный сектор не показывает фиксы и решается по подсказкам", async ({
  page,
}) => {
  const { mural, row, col, crop } = findAmbiguousSector();

  await page.goto(`/mural/${mural.id}/`);
  await page.getByRole("button", { name: "5 × 5" }).click();
  await page.locator(`[data-mural-sector="${row}-${col}"]`).click();

  await expect(page.locator(".is-given")).toHaveCount(0);

  const ink = crop.flatMap((line, y) =>
    [...line].map((cell, x) => (cell === "#" ? y * 5 + x : -1)),
  );

  for (const index of ink) {
    if (index >= 0) {
      await page.locator(`[data-sector-cell="${index}"]`).click();
    }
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
    return raw
      ? (JSON.parse(raw) as {
          cells: number[];
          signature?: string;
          artVersion?: number;
        })
      : null;
  });

  expect(saved?.signature).toBe(bouquet.signature);
  expect(saved?.artVersion).toBe(bouquet.artVersion);
  expect(saved?.cells.every((cell) => cell === 0)).toBe(true);
});

test("оценка хризантемами ставится, сбрасывается и не открывает картину", async ({
  page,
}) => {
  const mural = groupMuralsByRelease(murals)[0].murals[0];
  await page.goto("/");

  const link = page.locator(
    `.mural-card__main[href$="/mural/${mural.id}/"]`,
  );
  const card = link.locator("..");
  const flowers = card.locator(".mural-rating").getByRole("radio");
  const key = `nonogram:rating:${mural.id}`;

  await expect(flowers).toHaveCount(5);
  await expect(page).toHaveURL(/\/$/);

  await flowers.nth(2).click();
  await expect(flowers.nth(2)).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate((storageKey) => localStorage.getItem(storageKey), key)).toBe("3");
  await expect(page).toHaveURL(/\/$/);

  await page.reload();
  await expect(flowers.nth(2)).toHaveAttribute("aria-checked", "true");

  await flowers.nth(2).click();
  await expect(flowers.nth(0)).toHaveAttribute("aria-checked", "false");
  expect(await page.evaluate((storageKey) => localStorage.getItem(storageKey), key)).toBeNull();
});
