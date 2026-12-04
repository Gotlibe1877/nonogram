/**
 * Ссылка на разовый донат. Платёжную страницу обслуживает ЮMoney или Т-Банк:
 * сайт только открывает её, карты и платёжные данные не проходят через нас.
 *
 * Пустая или невалидная ссылка скрывает кнопки донатов.
 */
export function sanitizeDonateUrl(value: string | undefined): string {
  const raw = value?.trim() ?? "";
  if (!raw) return "";

  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export const DONATE_URL = sanitizeDonateUrl(
  process.env.NEXT_PUBLIC_DONATE_URL,
);

/** Статический QR СБП из банка. Лежит в public/donate/sbp-qr.png. */
export const SBP_QR_IMAGE = "/donate/sbp-qr.png";
export const sbpEnabled = true;

/** Ссылка из QR: открывает получателя в СберБанк Онлайн. */
export const SBP_APP_URL =
  "https://www.sberbank.ru/ru/choise_bank?requisiteNumber=79277380320&bankCode=100000000111";

export const donateEnabled = DONATE_URL.length > 0 || sbpEnabled;
