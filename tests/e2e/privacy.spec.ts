import { expect, test } from "@playwright/test";

test("политика конфиденциальности доступна из подвала", async ({ page }) => {
  await page.goto("/");
  await page
    .locator(".site-footer")
    .getByRole("link", { name: "Конфиденциальность" })
    .click();

  await expect(page).toHaveURL(/\/privacy\/$/);
  await expect(
    page.getByRole("heading", { name: "Конфиденциальность" }),
  ).toBeVisible();

  const body = page.locator(".privacy__body");
  await expect(body).toContainText("localStorage");
  await expect(body).toContainText("Яндекс.Метрику");
  await expect(body).toContainText("cookies");
  await expect(body).toContainText("ЮMoney");
  await expect(body).toContainText("japcross@mail.ru");
});

test("320: политика не переполняет страницу", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 800 },
  });
  const page = await context.newPage();
  await page.goto("/privacy/");

  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);

  await context.close();
});
