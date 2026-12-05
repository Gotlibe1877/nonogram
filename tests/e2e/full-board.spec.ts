import { expect, test } from "@playwright/test";

const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IPAD =
  "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";

test("компьютер: «Целиком» есть даже в узком окне", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 800, height: 900 },
  });
  const page = await context.newPage();

  await page.goto("/mural/wave/");
  const full = page.getByRole("button", { name: "Целиком" });
  await expect(full).toBeVisible();
  await full.click();

  await expect(page.locator(".full-overlay")).toBeVisible();
  await expect(page.locator("[data-full-cell]")).toHaveCount(2500);

  await page.locator(".full-card .win__close").click();
  await expect(page.locator(".full-overlay")).toBeHidden();
  await context.close();
});

test("телефон: «Целиком» нет", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: IPHONE,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();

  await page.goto("/mural/wave/");
  await expect(page.getByRole("button", { name: "Целиком" })).toHaveCount(0);
  await context.close();
});

test("планшет 820: «Целиком» нет", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 820, height: 1180 },
    userAgent: IPAD,
    hasTouch: true,
  });
  const page = await context.newPage();

  await page.goto("/mural/wave/");
  await expect(page.getByRole("button", { name: "Целиком" })).toHaveCount(0);
  await context.close();
});

test("планшет 1024: «Целиком» есть", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 768 },
    userAgent: IPAD,
    hasTouch: true,
  });
  const page = await context.newPage();

  await page.goto("/mural/wave/");
  const full = page.getByRole("button", { name: "Целиком" });
  await expect(full).toBeVisible();
  await full.click();
  await expect(page.locator("[data-full-cell]")).toHaveCount(2500);
  await context.close();
});

test("компьютер с тачскрином: «Целиком» есть в окне 900", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 900, height: 900 },
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    hasTouch: true,
  });
  const page = await context.newPage();

  await page.goto("/mural/wave/");
  await expect(page.getByRole("button", { name: "Целиком" })).toBeVisible();
  await context.close();
});

test("компьютер: «Целиком» на картине 100×100", async ({ page }) => {
  await page.goto("/mural/castle/");
  const full = page.getByRole("button", { name: "Целиком" });
  await expect(full).toBeVisible();
  await full.click();

  await expect(page.locator(".full-overlay")).toBeVisible();
  await expect(page.locator(".full-canvas")).toBeVisible();
  await expect(page.locator(".canvas-clue--row")).toHaveCount(100);
  await expect(page.locator(".canvas-clue--col")).toHaveCount(100);

  await page.getByRole("button", { name: "Приблизить" }).click();
  await page.getByRole("button", { name: "Вписать" }).click();

  await page.locator(".full-card .win__close").click();
  await expect(page.locator(".full-overlay")).toBeHidden();
});

test("компьютер: «Целиком» на картине 200×200", async ({ page }) => {
  await page.goto("/mural/portrait/");
  const full = page.getByRole("button", { name: "Целиком" });
  await expect(full).toBeVisible();
  await full.click();

  await expect(page.locator(".full-canvas")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator(".canvas-clue--row")).toHaveCount(200);
  await expect(page.locator(".canvas-clue--col")).toHaveCount(200);
});

test("canvas: клавиатура ставит тушь и двигает фокус", async ({ page }) => {
  await page.goto("/mural/torii/");
  await page.getByRole("button", { name: "Целиком" }).click();

  const canvas = page.locator(".full-canvas");
  await expect(canvas).toBeVisible();
  await canvas.focus();

  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Space");

  await expect(page.locator(".full-overlay .sr-only")).toContainText("Строка 1");

  const filled = await canvas.evaluate((element) => {
    const board = element as HTMLCanvasElement;
    const context = board.getContext("2d")!;
    const dpr = window.devicePixelRatio || 1;
    const cell = board.width / dpr / 100;
    const read = (col: number) => {
      const data = context.getImageData(
        Math.floor((col + 0.5) * cell * dpr),
        Math.floor(0.5 * cell * dpr),
        1,
        1,
      ).data;
      return data[0] < 60 && data[1] < 60 && data[2] < 60;
    };
    return [read(0), read(1)];
  });

  expect(filled).toEqual([true, true]);
});
