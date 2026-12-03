import { describe, expect, it } from "vitest";
import { sanitizeDonateUrl } from "@/lib/donate";

describe("ссылка на донат", () => {
  it("принимает http и https", () => {
    expect(sanitizeDonateUrl("https://yoomoney.ru/to/123")).toBe(
      "https://yoomoney.ru/to/123",
    );
    expect(sanitizeDonateUrl(" http://example.com/donate ")).toBe(
      "http://example.com/donate",
    );
  });

  it("скрывает пустую и невалидную ссылку", () => {
    expect(sanitizeDonateUrl(undefined)).toBe("");
    expect(sanitizeDonateUrl("")).toBe("");
    expect(sanitizeDonateUrl("   ")).toBe("");
    expect(sanitizeDonateUrl("javascript:alert(1)")).toBe("");
    expect(sanitizeDonateUrl("mailto:test@example.com")).toBe("");
    expect(sanitizeDonateUrl("не ссылка")).toBe("");
  });
});
