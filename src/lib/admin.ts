/**
 * Доступ к скрытой админке.
 *
 * Сайт статический (GitHub Pages), поэтому это не защита, а ограничитель:
 * в коде лежит только SHA-256 пароля, а решения картин и так попадают
 * в бандл. Страница нужна для проверки картинок перед публикацией.
 */

export const ADMIN_STORAGE_KEY = "nonogram:admin";

/** SHA-256 пароля админки. */
export const ADMIN_PASSWORD_HASH =
  "c40d258dd2b08097206bff59eeac539038787431c31368cb704e8da9bde209f3";

export type AdminStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

function toHex(buffer: ArrayBuffer) {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashAdminPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return toHex(digest);
}

export async function verifyAdminPassword(
  password: string,
  expected = ADMIN_PASSWORD_HASH,
) {
  const actual = await hashAdminPassword(password);
  return actual === expected;
}

/** Открыт ли доступ в этом браузере. Храним хеш: смена пароля закрывает вход. */
export function isAdminUnlocked(storage: AdminStorage | null | undefined) {
  if (!storage) return false;
  try {
    return storage.getItem(ADMIN_STORAGE_KEY) === ADMIN_PASSWORD_HASH;
  } catch {
    return false;
  }
}

export function unlockAdmin(storage: AdminStorage | null | undefined) {
  if (!storage) return;
  try {
    storage.setItem(ADMIN_STORAGE_KEY, ADMIN_PASSWORD_HASH);
  } catch {
    // Приватный режим или запрет хранилища — просто не запоминаем вход.
  }
}

export function lockAdmin(storage: AdminStorage | null | undefined) {
  if (!storage) return;
  try {
    storage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // Ничего не делаем: доступа в хранилище всё равно нет.
  }
}

/** localStorage без исключений: в SSR и приватном режиме его может не быть. */
export function adminStorage(): AdminStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}
