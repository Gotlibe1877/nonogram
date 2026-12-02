import { describe, expect, it } from "vitest";
import {
  RATING_MAX,
  normalizeRating,
  ratingKey,
  readRating,
  saveRating,
  type RatingStorage,
} from "@/lib/ratings";

function memoryStorage(): RatingStorage {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
}

describe("оценка картины", () => {
  it("нормализует только целые 1–5", () => {
    expect(normalizeRating(1)).toBe(1);
    expect(normalizeRating(5)).toBe(5);
    expect(normalizeRating("4")).toBe(4);
    expect(normalizeRating(0)).toBe(0);
    expect(normalizeRating(6)).toBe(0);
    expect(normalizeRating(3.5)).toBe(0);
    expect(normalizeRating(null)).toBe(0);
  });

  it("сохраняет и читает оценку", () => {
    const storage = memoryStorage();

    expect(readRating(storage, "fuji")).toBe(0);
    saveRating(storage, "fuji", 3);
    expect(storage.getItem(ratingKey("fuji"))).toBe("3");
    expect(readRating(storage, "fuji")).toBe(3);
  });

  it("ноль удаляет оценку", () => {
    const storage = memoryStorage();
    saveRating(storage, "fuji", 3);

    saveRating(storage, "fuji", 0);
    expect(storage.getItem(ratingKey("fuji"))).toBeNull();
    expect(readRating(storage, "fuji")).toBe(0);
  });

  it("без хранилища оценка не падает", () => {
    expect(readRating(null, "fuji")).toBe(0);
    expect(saveRating(null, "fuji", 4)).toBe(4);
  });

  it("максимум — пять хризантем", () => {
    expect(RATING_MAX).toBe(5);
  });
});
