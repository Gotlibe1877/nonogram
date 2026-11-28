import { expect, test } from "@playwright/test";

const LANTERN = [
  "...##...",
  "..####..",
  ".######.",
  "########",
  "#..##..#",
  "#..##..#",
  ".######.",
  "..####..",
];

const filled = LANTERN.flatMap((row, y) =>
  [...row]
    .map((cell, x) => (cell === "#" ? y * LANTERN.length + x : -1))
    .filter((index) => index >= 0),
);

test("«Фонарь» решается, победа и прогресс сохраняются", async ({ page }) => {
  await page.goto("/puzzle/lantern/");

  for (const index of filled) {
    await page.locator(`[data-cell="${index}"]`).click();
  }

  const dialog = page.locator(".win");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("h2")).toHaveText("Картина готова");
  await expect(dialog.locator(".win__record")).toHaveText("Новый рекорд");
  await expect(dialog.locator(".win__time strong")).toHaveText(/^\d{2}:\d{2}$/);

  await page.locator(".win__close").click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".puzzle__badge")).toHaveText("Решено");

  await page.reload();

  await expect(page.locator(".puzzle__badge")).toHaveText("Решено");
  await expect(page.locator(".board__cell.is-on")).toHaveCount(filled.length);
});

test("пауза прячет доску и возвращает её", async ({ page }) => {
  await page.goto("/puzzle/wave/");

  await page.getByRole("button", { name: "Пауза" }).click();
  await expect(page.locator(".board-pause")).toBeVisible();
  await expect(page.locator(".board-pause")).toContainText("Доска спрятана");

  await page.getByRole("button", { name: "Продолжить" }).click();
  await expect(page.locator(".board-pause")).toBeHidden();
});

test("отработанные подсказки зачёркиваются", async ({ page }) => {
  await page.goto("/puzzle/lantern/");

  const row = page.locator(".board__clue--row").nth(3);
  const column = page.locator(".board__clue--col").nth(3);

  await expect(row).not.toHaveClass(/is-done/);
  await expect(column).not.toHaveClass(/is-done/);

  // четвёртая строка целиком: подсказка [8]
  for (let index = 24; index < 32; index += 1) {
    await page.locator(`[data-cell="${index}"]`).click();
  }
  await expect(row).toHaveClass(/is-done/);

  // убрали одну клетку — зачёркивание снялось
  await page.locator('[data-cell="24"]').click();
  await expect(row).not.toHaveClass(/is-done/);

  // четвёртый столбец целиком: подсказка [8], клетка строки 4 уже стоит
  for (const index of [3, 11, 19, 35, 43, 51, 59]) {
    await page.locator(`[data-cell="${index}"]`).click();
  }
  await expect(column).toHaveClass(/is-done/);
});

test("полная доска с ошибкой: показать, исправить и решить", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto("/puzzle/lantern/");

  const drag = async (from: number, to: number) => {
    const start = await page.locator(`[data-cell="${from}"]`).boundingBox();
    const end = await page.locator(`[data-cell="${to}"]`).boundingBox();
    if (!start || !end) throw new Error("доска не помещается в окно");

    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, {
      steps: Math.max(2, to - from + 1),
    });
    await page.mouse.up();
  };

  // все клетки — крестики
  await page.getByRole("button", { name: "Крестик" }).click();
  for (let row = 0; row < LANTERN.length; row += 1) {
    await drag(row * LANTERN.length, row * LANTERN.length + LANTERN.length - 1);
  }
  await expect(page.locator(".board__cell.is-cross")).toHaveCount(64);

  const dialog = page.locator(".win");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("h2")).toHaveText("В решении есть ошибка");

  // «Позже» оставляет предложение исправить под доской
  await dialog.getByRole("button", { name: "Позже" }).click();
  await expect(dialog).toBeHidden();

  const bar = page.locator(".puzzle__error");
  await expect(bar).toContainText("В решении есть ошибка");
  await bar.getByRole("button", { name: "Показать ошибки" }).click();

  await expect(bar).toContainText("Киноварью");
  // клетка 0 в решении пустая — крестик там допустим
  await expect(page.locator('[data-cell="0"]')).not.toHaveClass(/is-wrong/);
  // клетка 3 должна быть тушью — крестик на ней ошибка
  await expect(page.locator('[data-cell="3"]')).toHaveClass(/is-wrong/);

  // очищаем и решаем заново
  await page.getByRole("button", { name: "Очистить" }).click();
  await expect(page.locator(".board__cell.is-on")).toHaveCount(0);
  await expect(page.locator(".board__cell.is-cross")).toHaveCount(0);
  await expect(bar).toBeHidden();

  await page.getByRole("button", { name: "Тушь" }).click();
  for (let row = 0; row < LANTERN.length; row += 1) {
    let from = -1;
    for (let col = 0; col <= LANTERN.length; col += 1) {
      const ink = col < LANTERN.length && LANTERN[row][col] === "#";
      if (ink && from < 0) from = col;
      if (!ink && from >= 0) {
        await drag(row * LANTERN.length + from, row * LANTERN.length + col - 1);
        from = -1;
      }
    }
  }

  await expect(page.locator(".win h2")).toHaveText("Картина готова");
});
