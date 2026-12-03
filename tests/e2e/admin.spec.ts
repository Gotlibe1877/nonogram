import { expect, test } from "@playwright/test";
import { ADMIN_PASSWORD_HASH, ADMIN_STORAGE_KEY } from "../../src/lib/admin";
import { murals } from "../../src/lib/murals";

test("админка закрыта паролем и не индексируется", async ({ page }) => {
  await page.goto("/admin/");

  await expect(page.getByRole("heading", { name: "Админка" })).toBeVisible();
  await expect(page.getByLabel("Пароль")).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("неверный пароль не открывает галерею", async ({ page }) => {
  await page.goto("/admin/");

  await page.getByLabel("Пароль").fill("wrong");
  await page.getByRole("button", { name: "Открыть", exact: true }).click();

  await expect(page.locator(".admin-gate__error")).toHaveText(
    "Неверный пароль.",
  );
  await expect(page.locator(".admin-card")).toHaveCount(0);
});

test("сохранённый вход открывает решённые картины и снимается блокировкой", async ({
  page,
}) => {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [ADMIN_STORAGE_KEY, ADMIN_PASSWORD_HASH] as const,
  );

  await page.goto("/admin/");

  await expect(page.locator(".admin-card")).toHaveCount(murals.length);
  await expect(page.locator(".admin-card").first()).toContainText("Секторов");
  await expect(page.locator(".admin-card canvas").first()).toBeVisible();
  await expect(page.locator(".admin-card canvas").first()).toHaveAttribute(
    "width",
    String(murals[0].width),
  );

  await page.reload();
  await expect(page.locator(".admin-card")).toHaveCount(murals.length);

  await page.getByRole("button", { name: "Заблокировать" }).click();
  await expect(page.getByLabel("Пароль")).toBeVisible();
});

test("на сайте нет ссылок на админку", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator('a[href*="/admin"]')).toHaveCount(0);
});

test("проверка картинки считает сектора и находит неоднозначные", async ({
  page,
}) => {
  await page.addInitScript(
    ([key, value]) => {
      localStorage.setItem(key, value);
    },
    [ADMIN_STORAGE_KEY, ADMIN_PASSWORD_HASH] as const,
  );

  await page.goto("/admin/");
  await expect(page.locator(".admin-card")).toHaveCount(murals.length);

  await page.locator('input[type="file"]').setInputFiles("murals/car/image.png");

  const muralSize = page
    .locator(".admin-check__stats > div", { hasText: "Размер мурала" })
    .locator("dd");

  await expect(muralSize).toHaveText("170 × 55");

  await page.getByLabel("Обрезать пустые поля по рисунку").uncheck();
  await expect(muralSize).toHaveText("170 × 60");

  await page.getByRole("button", { name: "Проверить сектора" }).click();
  await expect(page.locator(".admin-check__verdict").first()).toContainText(
    "Уникальных",
    { timeout: 30_000 },
  );
  await expect(page.locator(".admin-check__problems").first()).toContainText(
    "неоднозначный",
  );
});
