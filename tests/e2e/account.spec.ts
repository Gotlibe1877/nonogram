import { expect, test } from "@playwright/test";
import { getPuzzle } from "../../src/lib/puzzles";

function gridOf(rows: string[]) {
  return rows.flatMap((row) =>
    [...row].map((cell) => (cell === "#" ? 1 : 0)),
  );
}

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

test("кабинет показывает локальный прогресс и подсказки", async ({ page }) => {
  const lantern = getPuzzle("lantern")!;
  const grid = gridOf(lantern.solution);

  await page.addInitScript(
    ([items, now]) => {
      for (const [key, value] of items) {
        localStorage.setItem(key, value);
      }
      localStorage.setItem(
        "nonogram:hints:lantern",
        JSON.stringify({ available: 1, nextAt: Number(now) + 600_000, used: 2 }),
      );
    },
    [
      [
        ["nonogram:puzzle:lantern", JSON.stringify({ grid, elapsed: 65, won: true })],
        ["nonogram:best:lantern", "60"],
      ],
      Date.now(),
    ] as const,
  );

  await page.goto("/account/");

  await expect(
    page.getByRole("heading", { name: "Личный кабинет" }),
  ).toBeVisible();

  const stats = page.locator(".account-stat");
  await expect(stats.nth(0).locator("strong")).toHaveText("1/6");
  await expect(stats.nth(3).locator("strong")).toHaveText("2");

  const puzzle = page
    .locator(".account-item")
    .filter({ hasText: "Фонарь" })
    .first();
  await expect(puzzle).toContainText("Решено");
  await expect(puzzle).toContainText("Рекорд: 01:00");
  await expect(puzzle).toContainText("Тушь: 100%");

  const hints = page
    .locator(".account-item")
    .filter({ hasText: "Фонарь" })
    .last();
  await expect(hints).toContainText("Осталось: 1 / 3");
  await expect(hints).toContainText(/Следующая через: (09:5\d|10:00)/);
});

test("экспорт, импорт и сброс прогресса", async ({ page }) => {
  const lantern = getPuzzle("lantern")!;
  const grid = gridOf(lantern.solution);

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
    puzzles: {
      [lantern.id]: {
        grid,
        elapsed: 30,
        won: true,
        best: 25,
        hints: { available: 2, nextAt: 0, used: 1 },
      },
    },
    murals: {},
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

  await expect(page.locator(".account-stat").nth(0).locator("strong")).toHaveText(
    "1/6",
  );
  await expect(
    page.locator(".account-item").filter({ hasText: "Фонарь" }).first(),
  ).toContainText("Рекорд: 00:25");

  await page.getByRole("button", { name: "Сбросить", exact: true }).click();
  await expect(
    page.getByText("Сбросить прогресс без возможности вернуть?"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Да, сбросить" }).click();
  await expect(page.getByText("Прогресс сброшен.")).toBeVisible();
  await expect(page.locator(".account-stat").nth(0).locator("strong")).toHaveText(
    "0/6",
  );
});

test("кабинет показывает подсказки муралов", async ({ page }) => {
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
    .filter({ hasText: "Фудзи" })
    .last();
  await expect(hints).toContainText("Истрачено: 1");
  await expect(hints).toContainText("Осталось: 2 / 3");
  await expect(hints).toContainText(/Следующая через: (09:5\d|10:00)/);
  await expect(page.locator(".account-stat").nth(3).locator("strong")).toHaveText(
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
