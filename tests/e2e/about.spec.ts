import { expect, test } from "@playwright/test";

test("«О проекте» открывается в окне, почта кликабельна", async ({ page }) => {
  await page.goto("/");

  await page
    .locator(".nav")
    .getByRole("button", { name: "О проекте" })
    .click();

  const dialog = page.getByRole("dialog", { name: "О проекте" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Даньшин Илья");
  await expect(dialog).toContainText("Тушь на бумаге");
  await expect(
    dialog.getByRole("link", { name: "japcross@mail.ru" }),
  ).toHaveAttribute("href", "mailto:japcross@mail.ru");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  await page
    .locator(".site-footer")
    .getByRole("button", { name: "О проекте" })
    .click();
  await expect(dialog).toBeVisible();
  await dialog.locator(".win__close").click();
  await expect(dialog).toBeHidden();
});

test("окно «О проекте» переводится на английский", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "EN" }).click();
  await page
    .locator(".nav")
    .getByRole("button", { name: "About" })
    .click();

  const dialog = page.getByRole("dialog", { name: "About" });
  await expect(dialog).toContainText("Ilya Danshin");
  await expect(dialog).toContainText("Ink on the paper");
  await expect(
    dialog.getByRole("link", { name: "japcross@mail.ru" }),
  ).toHaveAttribute("href", "mailto:japcross@mail.ru");
});
