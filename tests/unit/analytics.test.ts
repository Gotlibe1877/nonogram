import { describe, expect, it } from "vitest";
import {
  ANALYTICS_CONSENT_KEY,
  readConsent,
  saveConsent,
} from "@/lib/analytics";

function storage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe("analytics consent", () => {
  it("без сохранённого решения возвращает null", () => {
    expect(readConsent(storage())).toBeNull();
    expect(readConsent(null)).toBeNull();
  });

  it("читает сохранённые yes/no", () => {
    expect(readConsent(storage({ [ANALYTICS_CONSENT_KEY]: "yes" }))).toBe("yes");
    expect(readConsent(storage({ [ANALYTICS_CONSENT_KEY]: "no" }))).toBe("no");
  });

  it("игнорирует неожиданные значения", () => {
    expect(readConsent(storage({ [ANALYTICS_CONSENT_KEY]: "maybe" }))).toBeNull();
  });

  it("сохраняет решение", () => {
    const store = storage();
    saveConsent(store, "yes");
    expect(readConsent(store)).toBe("yes");
    saveConsent(store, "no");
    expect(readConsent(store)).toBe("no");
  });

  it("не падает без localStorage", () => {
    expect(() => saveConsent(null, "yes")).not.toThrow();
  });
});
