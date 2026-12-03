import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 320, height: 800 } });

const noOverflow = async (page: import("@playwright/test").Page) => {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
};

test("320: главная, обучение и «О проекте» без прокрутки", async ({ page }) => {
  await page.goto("/");
  await noOverflow(page);

  const headerFits = await page.evaluate(() => {
    const header = document.querySelector(".site-header__inner")!;
    return header.scrollWidth <= header.clientWidth;
  });
  expect(headerFits).toBe(true);

  await page.locator(".gate").click();
  await expect(page.locator("#training-panel .card")).toHaveCount(6);

  await page.locator(".site-footer").getByRole("button", { name: "О проекте" }).click();
  await expect(page.locator(".about-overlay")).toBeVisible();

  const overlayFits = await page.evaluate(() => {
    const overlay = document.querySelector(".about-overlay")!.getBoundingClientRect();
    return overlay.width <= document.documentElement.clientWidth;
  });
  expect(overlayFits).toBe(true);
});

test("320: доска головоломки и сектор 10×10 влезают", async ({ page }) => {
  await page.goto("/puzzle/koi/");
  await noOverflow(page);

  const boardFits = await page.evaluate(() => {
    const board = document.querySelector(".board-wrap")!.getBoundingClientRect();
    return board.left >= 0 && board.right <= document.documentElement.clientWidth;
  });
  expect(boardFits).toBe(true);

  await page.goto("/mural/fuji/");
  await expect(page.getByRole("button", { name: "Целиком" })).toHaveCount(0);
  await page.getByRole("button", { name: "10 × 10" }).click();
  await page.locator('[data-mural-sector="2-2"]').click();

  const sectorFits = await page.evaluate(() => {
    const inner = document.querySelector(".sector-board")!;
    return (
      inner.scrollWidth <= inner.clientWidth &&
      document.documentElement.scrollWidth <= document.documentElement.clientWidth
    );
  });
  expect(sectorFits).toBe(true);
});

test("320: кабинет и иконка в шапке влезают", async ({ page }) => {
  await page.goto("/account/");
  await noOverflow(page);

  const headerFits = await page.evaluate(() => {
    const header = document.querySelector(".site-header__inner")!;
    return header.scrollWidth <= header.clientWidth;
  });
  expect(headerFits).toBe(true);

  await expect(
    page
      .locator(".site-header")
      .getByRole("link", { name: "Личный кабинет" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Личный кабинет" }),
  ).toBeVisible();
});

test("320: плотная карта 200×200 влезает в оба режима", async ({ page }) => {
  await page.goto("/mural/portrait/");
  await noOverflow(page);

  await page.getByRole("button", { name: "5 × 5" }).click();
  await noOverflow(page);

  const mapFits = await page.evaluate(() => {
    const map = document.querySelector(".mural__map")!.getBoundingClientRect();
    return (
      map.left >= 0 &&
      map.right <= document.documentElement.clientWidth
    );
  });
  expect(mapFits).toBe(true);
});

test("320: плотная карта прокручивается, плитка не мельче 18 px", async ({
  page,
}) => {
  await page.goto("/mural/bouquet/");
  await noOverflow(page);

  const scroll = page.locator(".mural__map-scroll");
  const hint = page.locator(".mural__map-hint");
  const tileWidth = async () =>
    page
      .locator(".mural-tile")
      .first()
      .evaluate((element) => element.getBoundingClientRect().width);

  await expect(hint).toBeVisible();
  expect(await tileWidth()).toBeGreaterThanOrEqual(17.5);
  expect(
    await scroll.evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(true);

  await page.getByRole("button", { name: "5 × 5" }).click();
  await noOverflow(page);
  expect(await tileWidth()).toBeGreaterThanOrEqual(17.5);
  expect(
    await scroll.evaluate((element) => element.scrollWidth > element.clientWidth),
  ).toBe(true);
});
