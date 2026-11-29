export const HINT_LIMIT = 3;
export const HINT_REGENERATE_MS = 30 * 60 * 1000;

export type HintState = {
  available: number;
  nextAt: number;
  used: number;
};

export function initialHints(): HintState {
  return { available: HINT_LIMIT, nextAt: 0, used: 0 };
}

/**
 * Применяет восстановление: одна подсказка возвращается каждые 30 минут,
 * пока запас не достигнет трёх.
 */
export function normalizeHints(state: HintState, now: number): HintState {
  let available = Math.min(
    HINT_LIMIT,
    Math.max(0, Math.floor(state.available)),
  );
  let nextAt = Number.isFinite(state.nextAt) ? Math.max(0, state.nextAt) : 0;
  const used = Math.max(0, Math.floor(state.used));

  if (available >= HINT_LIMIT) {
    return { available: HINT_LIMIT, nextAt: 0, used };
  }

  if (nextAt === 0) nextAt = now + HINT_REGENERATE_MS;

  while (available < HINT_LIMIT && now >= nextAt) {
    available += 1;
    nextAt = available < HINT_LIMIT ? nextAt + HINT_REGENERATE_MS : 0;
  }

  return { available, nextAt, used };
}

/** Тратит одну подсказку, если запас не пуст. */
export function consumeHint(state: HintState, now: number): HintState {
  const current = normalizeHints(state, now);
  if (current.available <= 0) return current;

  return {
    available: current.available - 1,
    nextAt:
      current.available === HINT_LIMIT
        ? now + HINT_REGENERATE_MS
        : current.nextAt,
    used: current.used + 1,
  };
}

/**
 * Читает состояние подсказок из JSON. Старый формат хранил только `used`
 * внутри прогресса головоломки — его можно передать вторым аргументом.
 */
export function parseHintState(
  raw: string | null,
  now: number,
  legacyUsed = 0,
): HintState {
  if (raw !== null) {
    try {
      const data = JSON.parse(raw) as unknown;

      if (data && typeof data === "object" && !Array.isArray(data)) {
        const record = data as Record<string, unknown>;
        const used = clampInt(
          record.used,
          0,
          Number.MAX_SAFE_INTEGER,
          Math.max(0, Math.floor(legacyUsed)),
        );

        return normalizeHints(
          {
            available: clampInt(
              record.available,
              0,
              HINT_LIMIT,
              Math.max(0, HINT_LIMIT - used),
            ),
            nextAt:
              typeof record.nextAt === "number" &&
              Number.isFinite(record.nextAt)
                ? Math.max(0, record.nextAt)
                : 0,
            used,
          },
          now,
        );
      }
    } catch {
      /* битый JSON — считаем, что подсказок ещё не тратили */
    }
  }

  const used = Math.min(HINT_LIMIT, Math.max(0, Math.floor(legacyUsed)));
  return normalizeHints(
    { available: HINT_LIMIT - used, nextAt: 0, used },
    now,
  );
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}
