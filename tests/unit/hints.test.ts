import { describe, expect, it } from "vitest";
import {
  HINT_LIMIT,
  HINT_REGENERATE_MS,
  consumeHint,
  initialHints,
  normalizeHints,
  parseHintState,
} from "@/lib/hints";

const NOW = 1_700_000_000_000;

describe("подсказки", () => {
  it("начинается с трёх", () => {
    expect(initialHints()).toEqual({ available: 3, nextAt: 0, used: 0 });
    expect(HINT_LIMIT).toBe(3);
  });

  it("трата запускает восстановление через 30 минут", () => {
    const next = consumeHint(initialHints(), NOW);

    expect(next.available).toBe(2);
    expect(next.nextAt).toBe(NOW + HINT_REGENERATE_MS);
    expect(next.used).toBe(1);
  });

  it("восстанавливает по одной каждые 30 минут", () => {
    let state = consumeHint(initialHints(), NOW);
    state = consumeHint(state, NOW);
    state = consumeHint(state, NOW);

    expect(state.available).toBe(0);
    expect(state.nextAt).toBe(NOW + HINT_REGENERATE_MS);

    state = normalizeHints(state, NOW + HINT_REGENERATE_MS);
    expect(state.available).toBe(1);
    expect(state.nextAt).toBe(NOW + 2 * HINT_REGENERATE_MS);

    state = normalizeHints(state, NOW + 2 * HINT_REGENERATE_MS);
    expect(state.available).toBe(2);

    state = normalizeHints(state, NOW + 3 * HINT_REGENERATE_MS);
    expect(state.available).toBe(3);
    expect(state.nextAt).toBe(0);
  });

  it("долгое отсутствие восстанавливает весь запас", () => {
    const used = consumeHint(initialHints(), NOW);
    const state = normalizeHints(used, NOW + 10 * HINT_REGENERATE_MS);

    expect(state.available).toBe(3);
    expect(state.nextAt).toBe(0);
    expect(state.used).toBe(1);
  });

  it("не тратит подсказку при нуле", () => {
    const empty = { available: 0, nextAt: NOW + HINT_REGENERATE_MS, used: 3 };
    const next = consumeHint(empty, NOW);

    expect(next).toEqual(empty);
  });

  it("не поднимается выше трёх", () => {
    const state = normalizeHints(
      { available: 3, nextAt: NOW - 1, used: 0 },
      NOW,
    );

    expect(state.available).toBe(3);
    expect(state.nextAt).toBe(0);
  });

  it("планирует восстановление, если таймера ещё нет", () => {
    const state = normalizeHints(
      { available: 2, nextAt: 0, used: 1 },
      NOW,
    );

    expect(state.nextAt).toBe(NOW + HINT_REGENERATE_MS);
  });

  it("читает состояние из JSON и старый счётчик", () => {
    expect(parseHintState(null, NOW)).toEqual(initialHints());

    const stored = parseHintState(
      JSON.stringify({ available: 1, nextAt: NOW + 60_000, used: 2 }),
      NOW,
    );
    expect(stored).toEqual({
      available: 1,
      nextAt: NOW + 60_000,
      used: 2,
    });

    const legacy = parseHintState(null, NOW, 2);
    expect(legacy.available).toBe(1);
    expect(legacy.used).toBe(2);
    expect(legacy.nextAt).toBe(NOW + HINT_REGENERATE_MS);
  });

  it("переживает битый JSON и не выходит за границы", () => {
    const broken = parseHintState("{", NOW, 1);
    expect(broken.used).toBe(1);
    expect(broken.available).toBe(2);

    const clamped = parseHintState(
      JSON.stringify({ available: 99, nextAt: 5, used: 0 }),
      NOW,
    );
    expect(clamped.available).toBe(HINT_LIMIT);
    expect(clamped.nextAt).toBe(0);
  });
});
