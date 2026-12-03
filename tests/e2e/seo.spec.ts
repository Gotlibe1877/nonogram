import { expect, test } from "@playwright/test";

test("OG, sitemap, robots и 404", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    /\/og\.jpg$/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /^https:\/\/gotlibe1877\.github\.io/,
  );

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const sitemapText = await sitemap.text();
  expect(sitemapText).toContain("/mural/");
  expect(sitemapText).toContain("/puzzle/");

  const robots = await page.request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap:");

  await page.goto("/404.html");
  await expect(
    page.getByRole("heading", { name: "Страница не найдена" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "На главную" })).toHaveAttribute(
    "href",
    "/",
  );
});
