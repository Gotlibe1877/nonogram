import { expect, test } from "@playwright/test";
import { getMural } from "../../src/lib/murals";

function solvedCells() {
  const mural = getMural("portrait")!;
  return mural.solution.flatMap((line) =>
    [...line].map((cell) => (cell === "#" ? 1 : 0)),
  );
}

test("200×200: название скрыто по-японски и есть полная доска", async ({ page }) => {
  await page.goto("/mural/portrait/");

  await expect(page.locator("h1")).toContainText("エフゲニー・レオーノフ");
  await expect(page.getByRole("button", { name: "Целиком" })).toBeVisible();
  await expect(page.getByRole("button", { name: "10 × 10" })).toBeVisible();
  await expect(page.getByRole("button", { name: "5 × 5" })).toBeVisible();
});

test("200×200: после сборки название переводится", async ({ page }) => {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(
        key,
        JSON.stringify({ cells: value, updatedAt: new Date().toISOString() }),
      );
    },
    ["nonogram:mural:portrait", solvedCells()] as [string, number[]],
  );

  await page.goto("/mural/portrait/");
  await expect(page.locator("h1")).toContainText("Евгений Леонов");
  await expect(page.locator("h1")).toContainText("エフゲニー・レオーノフ");

  await page.getByRole("button", { name: "EN" }).click();
  await expect(page.locator("h1")).toContainText("Yevgeny Leonov");
});

test("200×200: карточка в коллекции тоже раскрывает название", async ({ page }) => {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(
        key,
        JSON.stringify({ cells: value, updatedAt: new Date().toISOString() }),
      );
    },
    ["nonogram:mural:portrait", solvedCells()] as [string, number[]],
  );

  await page.goto("/");
  const month = page.locator('[data-month="2026-11"] .mural-month__head');
  if ((await month.getAttribute("aria-expanded")) === "false") {
    await month.click();
  }
  const card = page
    .locator(".mural-card")
    .filter({ hasText: "Евгений Леонов" });
  await expect(card).toBeVisible();
  await expect(card).toContainText("200 × 200");

  const canvas = card.locator("canvas");
  await expect(canvas).toHaveAttribute("width", "200");
  await expect(canvas).toHaveAttribute("height", "200");

  await expect
    .poll(async () =>
      canvas.evaluate((element) => {
        const elementCanvas = element as HTMLCanvasElement;
        const data = elementCanvas
          .getContext("2d")!
          .getImageData(0, 0, elementCanvas.width, elementCanvas.height).data;
        let ink = 0;
        for (let index = 0; index < data.length; index += 4) {
          if (data[index + 3] > 200 && data[index] < 60) ink += 1;
        }
        return ink;
      }),
    )
    .toBeGreaterThan(1000);
});

test("длинное японское имя не ломает мобильную страницу", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/mural/portrait/");

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
      `${width}px`,
    ).toBe(true);
  }

  await expect(page.locator("h1")).toContainText("エフゲニー・レオーノフ");
});
