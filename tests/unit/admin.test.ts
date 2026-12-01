import { describe, expect, it } from "vitest";
import {
  ADMIN_PASSWORD_HASH,
  ADMIN_STORAGE_KEY,
  hashAdminPassword,
  isAdminUnlocked,
  lockAdmin,
  unlockAdmin,
  verifyAdminPassword,
} from "../../src/lib/admin";

function memoryStorage() {
  const values = new Map<string, string>();

  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    },
  };
}

describe("доступ в админку", () => {
  it("хеш пароля детерминированный и нужной длины", async () => {
    const hash = await hashAdminPassword("test-password");

    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashAdminPassword("test-password")).toBe(hash);
    expect(ADMIN_PASSWORD_HASH).toMatch(/^[0-9a-f]{64}$/);
  });

  it("верный пароль проходит, неверный — нет", async () => {
    const hash = await hashAdminPassword("test-password");

    expect(await verifyAdminPassword("test-password", hash)).toBe(true);
    expect(await verifyAdminPassword("test-passworD", hash)).toBe(false);
    expect(await verifyAdminPassword("", hash)).toBe(false);
    expect(await verifyAdminPassword("test-password")).toBe(false);
  });

  it("после разблокировки вход запоминается, после блокировки — нет", () => {
    const storage = memoryStorage();

    expect(isAdminUnlocked(storage)).toBe(false);
    unlockAdmin(storage);
    expect(storage.getItem(ADMIN_STORAGE_KEY)).toBe(ADMIN_PASSWORD_HASH);
    expect(isAdminUnlocked(storage)).toBe(true);
    lockAdmin(storage);
    expect(isAdminUnlocked(storage)).toBe(false);
  });

  it("чужое значение в хранилище не открывает доступ", () => {
    const storage = memoryStorage();
    storage.setItem(ADMIN_STORAGE_KEY, "1");

    expect(isAdminUnlocked(storage)).toBe(false);
  });

  it("без хранилища доступ закрыт и ничего не падает", () => {
    expect(isAdminUnlocked(null)).toBe(false);
    expect(() => unlockAdmin(null)).not.toThrow();
    expect(() => lockAdmin(undefined)).not.toThrow();
  });
});
