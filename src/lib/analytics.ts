export const ANALYTICS_CONSENT_KEY = "nonogram:analytics-consent";

export type AnalyticsConsent = "yes" | "no" | null;

type StorageLike = Pick<Storage, "getItem">;
type WritableStorageLike = Pick<Storage, "setItem">;

/** Читает решение пользователя по аналитическим cookies. */
export function readConsent(storage: StorageLike | null): AnalyticsConsent {
  if (!storage) return null;

  try {
    const value = storage.getItem(ANALYTICS_CONSENT_KEY);
    return value === "yes" || value === "no" ? value : null;
  } catch {
    return null;
  }
}

/** Сохраняет решение пользователя по аналитическим cookies. */
export function saveConsent(
  storage: WritableStorageLike | null,
  value: Exclude<AnalyticsConsent, null>,
) {
  if (!storage) return;

  try {
    storage.setItem(ANALYTICS_CONSENT_KEY, value);
  } catch {
    /* localStorage может быть недоступен */
  }
}
