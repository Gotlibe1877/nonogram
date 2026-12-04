import { expect, test } from "@playwright/test";
import type { Cell } from "../../src/lib/game";
import {
  buildSectors,
  getMural,
  murals,
  sectorTotals,
} from "../../src/lib/murals";

function gridOf(rows: string[]) {
  return rows.flatMap((row) =>
    [...row].map((cell) => (cell === "#" ? 1 : 0)),
  );
}

const totalSectors = murals.reduce(
  (sum, mural) =>
    sum +
    mural.sectorSizes.reduce((sectorSum, size) => {
      const cells = Array<Cell>(mural.width * mural.height).fill(0);
      return (
        sectorSum + sectorTotals(mural, buildSectors(mural, size, cells)).total
      );
    }, 0),
  0,
);

test("иконка в шапке ведёт в кабинет", async ({ page }) => {
  await page.goto("/");

  await page
    .locator(".site-header")
    .getByRole("link", { name: "Личный кабинет" })
    .click();

  await expect(page).toHaveURL(/\/account\/$/);
  await expect(
    page.getByRole("heading", { name: "Личный кабинет" }),
  ).toBeVisible();
});

test("кабинет показывает только муралы, без обучающих головоломок", async ({ page }) => {
  const fuji = getMural("fuji")!;
  const cells = gridOf(fuji.solution);
  const solvedCells = cells as Cell[];
  const modeTotals = (size: number) =>
    sectorTotals(fuji, buildSectors(fuji, size, solvedCells));
  const solvedSectors = fuji.sectorSizes.reduce(
    (sum, size) => sum + modeTotals(size).solved,
    0,
  );

  await page.addInitScript(
    ([key, value, hintsKey, hintsValue]) => {
      localStorage.setItem(key, JSON.stringify({ cells: value }));
      localStorage.setItem(hintsKey, hintsValue);
    },
    [
      "nonogram:mural:fuji",
      cells,
      "nonogram:mural-hints:fuji",
      JSON.stringify({ available: 1, nextAt: Date.now() + 600_000, used: 2 }),
    ] as const,
  );

  await page.goto("/account/");

  await expect(
    page.getByRole("heading", { name: "Личный кабинет" }),
  ).toBeVisible();

  const stats = page.locator(".account-stat");
  await expect(stats.nth(0).locator("strong")).toHaveText(
    `${solvedSectors}/${totalSectors}`,
  );
  await expect(stats.nth(1).locator("strong")).toHaveText(`1/${murals.length}`);
  await expect(stats.nth(2).locator("strong")).toHaveText("2");
  await expect(stats.nth(2)).toContainText("Подсказок муралов");

  const progress = page.locator(".account-card").filter({
    has: page.getByRole("heading", { name: "Прогресс" }),
  });
  await expect(progress).toContainText("Фудзи");
  await expect(progress).toContainText("Собрана");
  await expect(progress).toContainText(
    `5×5: ${modeTotals(5).solved}/${modeTotals(5).total}`,
  );
  await expect(progress).toContainText(
    `10×10: ${modeTotals(10).solved}/${modeTotals(10).total}`,
  );
  await expect(progress).toContainText("Тушь: 100%");
  await expect(progress).not.toContainText("Фонарь");
  await expect(progress).not.toContainText("Головоломки");

  const hintsCard = page.locator(".account-card").filter({
    has: page.getByRole("heading", { name: "Подсказки" }),
  });
  await expect(hintsCard).not.toContainText("Фонарь");

  const hints = page
    .locator(".account-item")
    .filter({ hasText: /^Фудзи/ })
    .last();
  await expect(hints).toContainText("Осталось: 1 / 3");
  await expect(hints).toContainText(/Следующая через: (09:5\d|10:00)/);
});

test("кабинет показывает японские имена нерешённых картин", async ({ page }) => {
  const bouquet = getMural("bouquet")!;
  await page.goto("/account/");

  const progress = page.locator(".account-card").filter({
    has: page.getByRole("heading", { name: "Прогресс" }),
  });
  await expect(progress).toContainText(bouquet.jp);
  await expect(progress).not.toContainText(bouquet.ru);

  const hints = page.locator(".account-card").filter({
    has: page.getByRole("heading", { name: "Подсказки" }),
  });
  await expect(hints).toContainText(bouquet.jp);
  await expect(hints).not.toContainText(bouquet.ru);
});

test("экспорт, импорт и сброс прогресса", async ({ page }) => {
  const fuji = getMural("fuji")!;
  const cells = gridOf(fuji.solution);
  const solvedCells = cells as Cell[];
  const solvedSectors = fuji.sectorSizes.reduce(
    (sum, size) =>
      sum + sectorTotals(fuji, buildSectors(fuji, size, solvedCells)).solved,
    0,
  );

  await page.goto("/account/");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Экспорт" }).click(),
  ]);

  expect(download.suggestedFilename()).toMatch(
    /^nonogram-progress-\d{4}-\d{2}-\d{2}\.json$/,
  );
  await expect(page.getByText("Файл сохранён.")).toBeVisible();

  const payload = {
    app: "nonogram",
    version: 1,
    exportedAt: new Date().toISOString(),
    puzzles: {},
    murals: {
      [fuji.id]: {
        cells,
        updatedAt: null,
        hints: { available: 2, nextAt: 0, used: 1 },
      },
    },
  };

  await page.locator(".account-file").setInputFiles({
    name: "progress.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(payload)),
  });

  await expect(
    page.getByText("Файл проверен. Заменить текущий прогресс?"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Заменить прогресс" }).click();
  await expect(page.getByText("Прогресс восстановлен.")).toBeVisible();

  const stats = page.locator(".account-stat");
  await expect(stats.nth(0).locator("strong")).toHaveText(
    `${solvedSectors}/${totalSectors}`,
  );
  await expect(stats.nth(1).locator("strong")).toHaveText(`1/${murals.length}`);
  await expect(stats.nth(2).locator("strong")).toHaveText("1");
  await expect(
    page.locator(".account-item").filter({ hasText: /^Фудзи/ }).first(),
  ).toContainText("Собрана");

  await page.getByRole("button", { name: "Сбросить", exact: true }).click();
  await expect(
    page.getByText("Сбросить прогресс без возможности вернуть?"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да, сбросить" }).click();
  await expect(page.getByText("Прогресс сброшен.")).toBeVisible();
  await expect(stats.nth(0).locator("strong")).toHaveText(`0/${totalSectors}`);
  await expect(stats.nth(1).locator("strong")).toHaveText(`0/${murals.length}`);
});

test("кабинет показывает подсказки муралов", async ({ page }) => {
  const fuji = getMural("fuji")!;

  await page.addInitScript(([key, value]) => {
    localStorage.setItem(key, value as string);
  }, [
    "nonogram:mural-hints:fuji",
    JSON.stringify({
      available: 2,
      nextAt: Date.now() + 600_000,
      used: 1,
    }),
  ] as const);

  await page.goto("/account/");

  const hints = page
    .locator(".account-item")
    .filter({ hasText: new RegExp(`^${fuji.jp}`) })
    .last();
  await expect(hints).toContainText("Истрачено: 1");
  await expect(hints).toContainText("Осталось: 2 / 3");
  await expect(hints).toContainText(/Следующая через: (09:5\d|10:00)/);
  await expect(page.locator(".account-stat").nth(2).locator("strong")).toHaveText(
    "1",
  );
});

test("аватар выбирается, сохраняется и виден в шапке", async ({ page }) => {
  await page.goto("/account/");

  const options = page.locator(".avatar-option");
  await expect(options).toHaveCount(36);

  await options.first().click();
  await expect(options.first()).toHaveClass(/is-active/);
  await expect(page.locator(".account-link__avatar")).toHaveAttribute(
    "src",
    /avatar-01\.webp$/,
  );

  await page.reload();
  await expect(page.locator(".avatar-option").first()).toHaveClass(
    /is-active/,
  );
  await expect(page.locator(".account-link__avatar")).toHaveAttribute(
    "src",
    /avatar-01\.webp$/,
  );

  await page.getByRole("button", { name: "Без аватара" }).click();
  await expect(page.locator(".account-link__avatar")).toHaveCount(0);
  await expect(options.first()).not.toHaveClass(/is-active/);
});

test("битый файл не заменяет прогресс", async ({ page }) => {
  await page.goto("/account/");

  await page.locator(".account-file").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("не json"),
  });

  await expect(
    page.getByText("Не удалось прочитать файл. Нужен JSON, сохранённый на этом сайте."),
  ).toBeVisible();
  await expect(
    page.getByText("Файл проверен. Заменить текущий прогресс?"),
  ).toHaveCount(0);
});
