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

/**
 * Отправляет цель в Яндекс.Метрику. Если счётчик не загружен (нет согласия или
 * не задан ID), вызов ничего не делает.
 */
export function trackGoal(goal: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;

  const id = process.env.NEXT_PUBLIC_METRICA_ID;
  if (!id) return;

  const ym = (window as Window & { ym?: (...args: unknown[]) => void }).ym;
  ym?.(Number(id), "reachGoal", goal, params);
}
