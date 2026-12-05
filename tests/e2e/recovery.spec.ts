import { expect, test } from "@playwright/test";

test("сброс пароля: страница и проверка формы", async ({ page }) => {
  await page.goto("/reset-password/?token=test-token");

  await expect(
    page.getByRole("heading", { name: "Новый пароль", level: 1 }),
  ).toBeVisible();

  const password = page.getByLabel("Новый пароль");
  const confirm = page.getByLabel("Повторите пароль");

  await password.fill("12345678");
  await confirm.fill("87654321");
  await page.getByRole("button", { name: "Сохранить пароль" }).click();

  await expect(page.getByRole("status")).toContainText("Пароли не совпадают.");

  await password.fill("12");
  await confirm.fill("12");
  await page.getByRole("button", { name: "Сохранить пароль" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Пароль должен быть не короче 8 символов.",
  );
});

test("сброс пароля без токена просит новое письмо", async ({ page }) => {
  await page.goto("/reset-password/");

  await page.getByLabel("Новый пароль").fill("12345678");
  await page.getByLabel("Повторите пароль").fill("12345678");
  await page.getByRole("button", { name: "Сохранить пароль" }).click();

  await expect(page.getByRole("status")).toContainText(
    "В ссылке нет токена. Запросите письмо ещё раз.",
  );
});

test("подтверждение email без токена сообщает об этом", async ({ page }) => {
  await page.goto("/verify-email/");

  await expect(
    page.getByRole("heading", { name: "Подтверждение email", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText(
    "В ссылке нет токена.",
  );
});

test("служебные страницы закрыты от индексации", async ({ page }) => {
  for (const path of ["/reset-password/", "/verify-email/"]) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
});
