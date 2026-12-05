import { expect, test } from "@playwright/test";

const DONATE = "https://example.com/donate";

test("окно доната: карта и СБП", async ({ page }) => {
  await page.goto("/");

  const header = page.locator(".donate-link--header");
  await expect(header).toBeVisible();
  await expect(header).toHaveAttribute("aria-haspopup", "dialog");
  await header.click();

  const dialog = page.locator(".donate-overlay");
  await expect(dialog).toBeVisible();

  const cardLink = dialog.getByRole("link", { name: "Перейти к оплате" });
  await expect(cardLink).toHaveAttribute("href", DONATE);
  await expect(cardLink).toHaveAttribute("target", "_blank");
  await expect(cardLink).toHaveAttribute("rel", /noopener/);

  await dialog.getByRole("tab", { name: "Картой / ЮMoney" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("tab", { name: "СБП по QR" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(dialog.locator("#donate-panel-card")).toBeHidden();
  const qr = dialog.locator(".donate-qr");
  await expect(qr).toBeVisible();
  await expect(qr).toHaveAttribute("src", /\/donate\/sbp-qr\.png$/);
  await expect
    .poll(() =>
      qr.evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  await expect(dialog.locator(".donate-steps")).toContainText(
    "Откройте приложение банка",
  );
  const sber = dialog.getByRole("link", {
    name: "Открыть в СберБанк Онлайн",
  });
  await expect(sber).toHaveAttribute("href", /sberbank\.ru/);
  await expect(sber).toHaveAttribute("target", "_blank");

  await dialog.getByRole("button", { name: "Ozon Банк" }).click();
  const ozonQr = dialog.locator(".donate-qr");
  await expect(ozonQr).toHaveAttribute("src", /\/donate\/ozon-qr\.png$/);
  await expect
    .poll(() =>
      ozonQr.evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBe(600);
  const ozon = dialog.getByRole("link", { name: "Открыть в Ozon Банк" });
  await expect(ozon).toHaveAttribute("href", /finance\.ozon\.ru/);

  await dialog.getByRole("button", { name: "Закрыть" }).click();
  await expect(dialog).toBeHidden();
});

test("донат открывается из подвала и «О проекте»", async ({ page }) => {
  await page.goto("/");

  await page.locator(".site-footer .donate-link--footer").click();
  await expect(page.locator(".donate-overlay")).toBeVisible();
  await page.locator(".donate-overlay").getByRole("button", { name: "Закрыть" }).click();

  await page.getByRole("button", { name: "О проекте" }).first().click();
  await page.locator(".about-overlay .donate-link--about").click();
  await expect(page.locator(".donate-overlay")).toBeVisible();
});

test("карта открывается в новой вкладке", async ({ page, context }) => {
  await context.route("https://example.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/html", body: "ok" }),
  );
  await page.goto("/");
  await page.locator(".donate-link--header").click();

  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("link", { name: "Перейти к оплате" }).click(),
  ]);

  await expect(popup).toHaveURL(DONATE);
  await popup.close();
});

test("320: окно доната и QR помещаются", async ({ browser }) => {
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

  await page.locator(".donate-link--header").click();
  await page.getByRole("tab", { name: "СБП по QR" }).click();
  await expect(page.locator(".donate-qr")).toBeVisible();
  const dialogFits = await page.evaluate(() => {
    const card = document.querySelector(".donate__card")!;
    const rect = card.getBoundingClientRect();
    return rect.left >= 0 && rect.right <= document.documentElement.clientWidth;
  });
  expect(dialogFits).toBe(true);

  await context.close();
});
