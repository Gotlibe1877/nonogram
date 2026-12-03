import { expect, test } from "@playwright/test";

const DONATE = "https://example.com/donate";

test("донат есть в шапке, подвале и «О проекте»", async ({ page }) => {
  await page.goto("/");

  const header = page.locator(".donate-link--header");
  await expect(header).toBeVisible();
  await expect(header).toHaveAttribute("href", DONATE);
  await expect(header).toHaveAttribute("target", "_blank");
  await expect(header).toHaveAttribute("rel", /noopener/);

  const footer = page.locator(".site-footer .donate-link--footer");
  await expect(footer).toHaveAttribute("href", DONATE);

  await page.getByRole("button", { name: "О проекте" }).first().click();
  const about = page.locator(".about-overlay .donate-link--about");
  await expect(about).toBeVisible();
  await expect(about).toHaveAttribute("href", DONATE);
  await expect(page.locator(".about__donate")).toContainText(
    "добровольные разовые донаты",
  );
});

test("донат открывается в новой вкладке", async ({ page, context }) => {
  await context.route("https://example.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "ok" }),
  );
  await page.goto("/");

  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page.locator(".donate-link--header").click(),
  ]);

  await expect(popup).toHaveURL(DONATE);
  await popup.close();
});

test("320: шапка с донатом помещается", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 800 },
  });
  const page = await context.newPage();
  await page.goto("/");

  const fits = await page.evaluate(() => {
    const header = document.querySelector(".site-header__inner")!;
    return header.scrollWidth <= header.clientWidth;
  });
  expect(fits).toBe(true);
  await expect(page.locator(".donate-link--header")).toBeVisible();
  await expect(
    page.locator(".donate-link--header .donate-link__label"),
  ).toBeHidden();

  await context.close();
});
