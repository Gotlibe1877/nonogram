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

export type SbpProvider = {
  id: "sber" | "ozon";
  qr: string;
  appUrl: string;
  bankKey: string;
  openKey: string;
};

/** Статические QR СБП из банков. Файлы лежат в public/donate/. */
export const SBP_PROVIDERS: SbpProvider[] = [
  {
    id: "sber",
    qr: "/donate/sbp-qr.png",
    appUrl:
      "https://www.sberbank.ru/ru/choise_bank?requisiteNumber=79277380320&bankCode=100000000111",
    bankKey: "donate.bank.sber",
    openKey: "donate.openSber",
  },
  {
    id: "ozon",
    qr: "/donate/ozon-qr.png",
    appUrl:
      "https://finance.ozon.ru/apps/sbp/ozonbankpay/01a240c4-4a80-799e-96bf-44708dcad56a",
    bankKey: "donate.bank.ozon",
    openKey: "donate.openOzon",
  },
];

export const sbpEnabled = SBP_PROVIDERS.length > 0;

export const donateEnabled = DONATE_URL.length > 0 || sbpEnabled;
