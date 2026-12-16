import { expect, test } from "@playwright/test";

test("главная: заголовок, FAQ и разметка WebSite", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Японские кроссворды/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Частые вопросы" }),
  ).toBeVisible();

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  expect(jsonLd.join(" ")).toContain('"@type":"WebSite"');
  expect(jsonLd.join(" ")).toContain('"@type":"FAQPage"');

  await expect(page).toHaveTitle(/Японские кроссворды онлайн/);
});

test("хаб: крошки, коллекция и FAQ", async ({ page }) => {
  await page.goto("/yaponskie-krossvordy/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Японские кроссворды" }),
  ).toBeVisible();

  const crumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
  await expect(crumbs).toContainText("Главная");

  await expect(page.getByRole("heading", { name: "Коллекция" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Сакура/ }).first(),
  ).toHaveAttribute("href", "/puzzle/sakura/");

  const jsonLd = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).join(" ");
  expect(jsonLd).toContain('"@type":"BreadcrumbList"');
  expect(jsonLd).toContain('"@type":"ItemList"');
});

test("посадочная «онлайн» и размер 10×10", async ({ page }) => {
  await page.goto("/yaponskie-krossvordy/onlajn/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Японские кроссворды онлайн",
    }),
  ).toBeVisible();
  await expect(page.getByText("Бесплатно и без регистрации")).toBeVisible();

  await page.goto("/yaponskie-krossvordy/10x10/");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Японские кроссворды 10×10",
    }),
  ).toBeVisible();

  const links = page.locator(".seo-catalog ul a");
  await expect(links).toHaveCount(4);
});

test("страница картины: крошки ведут в хаб", async ({ page }) => {
  await page.goto("/mural/bouquet/");

  const crumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
  await expect(crumbs).toBeVisible();
  await expect(
    crumbs.getByRole("link", { name: "Японские кроссворды" }),
  ).toHaveAttribute("href", "/yaponskie-krossvordy/");

  const jsonLd = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).join(" ");
  expect(jsonLd).toContain('"@type":"BreadcrumbList"');
});

test("гайд «Как решать»: шаги, ссылки и разметка Article", async ({ page }) => {
  await page.goto("/yaponskie-krossvordy/kak-reshat/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Как решать японские кроссворды",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "1. Найдите полные линии" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Кроссворды 10×10" }),
  ).toHaveAttribute("href", "/yaponskie-krossvordy/10x10/");

  const jsonLd = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).join(" ");
  expect(jsonLd).toContain('"@type":"Article"');
  expect(jsonLd).toContain('"@type":"FAQPage"');
});

test("гайд «Обозначения и подсказки»: разделы и перелинковка", async ({ page }) => {
  await page.goto("/yaponskie-krossvordy/oboznacheniya/");

  await expect(
    page.getByRole("heading", { level: 1, name: "Обозначения и подсказки" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Запас подсказок" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Как решать: пошаговый гайд" }),
  ).toHaveAttribute("href", "/yaponskie-krossvordy/kak-reshat/");

  const jsonLd = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).join(" ");
  expect(jsonLd).toContain('"@type":"Article"');
  expect(jsonLd).toContain('"@type":"FAQPage"');

  await page.goto("/yaponskie-krossvordy/");
  await expect(
    page.getByRole("link", { name: "Обозначения и подсказки" }),
  ).toHaveAttribute("href", "/yaponskie-krossvordy/oboznacheniya/");
});

test("страница «О проекте»: автор, почта и Organization", async ({ page }) => {
  await page.goto("/about/");

  await expect(
    page.getByRole("heading", { level: 1, name: "О проекте" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "japcross@mail.ru" })).toHaveAttribute(
    "href",
    "mailto:japcross@mail.ru",
  );
  await expect(
    page.getByRole("link", { name: "Политика конфиденциальности" }),
  ).toHaveAttribute("href", "/privacy/");

  const jsonLd = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).join(" ");
  expect(jsonLd).toContain('"@type":"Organization"');
  expect(jsonLd).toContain('"@type":"AboutPage"');
});

test("ссылка на сообщество ВКонтакте", async ({ page }) => {
  await page.goto("/");
  const vk = page.locator('.site-footer a[href="https://vk.ru/nonogramka"]');
  await expect(vk).toHaveCount(1);
  await expect(vk).toHaveAttribute("target", "_blank");

  await page.goto("/about/");
  await expect(
    page.getByRole("link", { name: "Сообщество ВКонтакте" }),
  ).toHaveAttribute("href", "https://vk.ru/nonogramka");
});

test("sitemap содержит посадочные страницы", async ({ page }) => {
  const response = await page.request.get("/sitemap.xml");
  const text = await response.text();

  for (const path of [
    "/yaponskie-krossvordy/",
    "/yaponskie-krossvordy/onlajn/",
    "/yaponskie-krossvordy/10x10/",
    "/yaponskie-krossvordy/dlya-nachinayushhih/",
    "/yaponskie-krossvordy/kak-reshat/",
    "/yaponskie-krossvordy/oboznacheniya/",
    "/about/",
  ]) {
    expect(text).toContain(path);
  }
});
