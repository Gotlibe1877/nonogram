export const RATING_MAX = 5;

export type RatingStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const ratingKey = (id: string) => `nonogram:rating:${id}`;

/** 0 — оценки нет, 1–5 — выбранная хризантема. */
export function normalizeRating(value: unknown): number {
  const rating =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value)
        : NaN;

  return Number.isInteger(rating) && rating >= 1 && rating <= RATING_MAX
    ? rating
    : 0;
}

export function readRating(
  storage: RatingStorage | null | undefined,
  id: string,
): number {
  if (!storage) return 0;
  try {
    return normalizeRating(storage.getItem(ratingKey(id)));
  } catch {
    return 0;
  }
}

export function saveRating(
  storage: RatingStorage | null | undefined,
  id: string,
  value: unknown,
): number {
  const rating = normalizeRating(value);
  if (!storage) return rating;

  try {
    if (rating === 0) storage.removeItem(ratingKey(id));
    else storage.setItem(ratingKey(id), String(rating));
  } catch {
    // localStorage может быть недоступен.
  }

  return rating;
}
