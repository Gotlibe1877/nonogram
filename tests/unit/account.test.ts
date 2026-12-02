import { describe, expect, it } from "vitest";
import {
  applyExport,
  buildExport,
  collectAccount,
  muralProgressKey,
  parseExport,
  puzzleBestKey,
  puzzleHintsKey,
  puzzleProgressKey,
  resetProgress,
  type StorageLike,
} from "@/lib/account";
import { AVATAR_KEY } from "@/lib/avatars";
import { muralHintsKey } from "@/lib/mural-hints";
import type { Cell } from "@/lib/game";
import { HINT_LIMIT } from "@/lib/hints";
import { getMural } from "@/lib/murals";
import { getPuzzle } from "@/lib/puzzles";
import { ratingKey, saveRating } from "@/lib/ratings";

const NOW = 1_800_000_000_000;

class MemoryStorage implements StorageLike {
  private data = new Map<string, string>();

  getItem(key: string) {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.data.set(key, value);
  }

  removeItem(key: string) {
    this.data.delete(key);
  }

  has(key: string) {
    return this.data.has(key);
  }
}

function gridOf(rows: string[]): Cell[] {
  return rows.flatMap((row) =>
    [...row].map((cell): Cell => (cell === "#" ? 1 : 0)),
  );
}

describe("личный кабинет: данные", () => {
  it("на пустом хранилище показывает полный запас подсказок", () => {
    const summary = collectAccount(new MemoryStorage(), NOW);

    expect(summary.totals.puzzlesSolved).toBe(0);
    expect(summary.totals.muralsAssembled).toBe(0);
    expect(summary.totals.hintsUsed).toBe(0);
    expect(summary.avatar).toBeNull();
    expect(summary.totals.sectorsTotal).toBeGreaterThan(0);
    expect(
      summary.puzzles.every((item) => item.hints.available === HINT_LIMIT),
    ).toBe(true);
  });

  it("читает решённую головоломку, рекорд и подсказки", () => {
    const storage = new MemoryStorage();
    const puzzle = getPuzzle("lantern")!;

    storage.setItem(
      puzzleProgressKey(puzzle.id),
      JSON.stringify({
        grid: gridOf(puzzle.solution),
        elapsed: 65,
        won: true,
      }),
    );
    storage.setItem(puzzleBestKey(puzzle.id), "60");
    storage.setItem(
      puzzleHintsKey(puzzle.id),
      JSON.stringify({ available: 1, nextAt: NOW + 600_000, used: 2 }),
    );

    const summary = collectAccount(storage, NOW);
    const item = summary.puzzles.find(
      (entry) => entry.puzzle.id === puzzle.id,
    )!;

    expect(item.solved).toBe(true);
    expect(item.started).toBe(true);
    expect(item.best).toBe(60);
    expect(item.ink.done).toBe(item.ink.total);
    expect(item.hints.available).toBe(1);
    expect(item.hints.used).toBe(2);
    expect(summary.totals.puzzlesSolved).toBe(1);
    expect(summary.totals.hintsUsed).toBe(2);
  });

  it("понимает старый формат, где подсказки лежали в прогрессе", () => {
    const storage = new MemoryStorage();
    const puzzle = getPuzzle("sakura")!;

    storage.setItem(
      puzzleProgressKey(puzzle.id),
      JSON.stringify({ grid: gridOf(puzzle.solution), elapsed: 10, hints: 2 }),
    );

    const item = collectAccount(storage, NOW).puzzles.find(
      (entry) => entry.puzzle.id === puzzle.id,
    )!;

    expect(item.hints.used).toBe(2);
    expect(item.hints.available).toBe(1);
    expect(item.started).toBe(true);
  });

  it("считает собранную картину и сектора", () => {
    const storage = new MemoryStorage();
    const mural = getMural("fuji")!;

    storage.setItem(
      muralProgressKey(mural.id),
      JSON.stringify({
        cells: gridOf(mural.solution),
        updatedAt: new Date(NOW).toISOString(),
      }),
    );
    storage.setItem(
      muralHintsKey(mural.id),
      JSON.stringify({ available: 2, nextAt: 0, used: 1 }),
    );

    const summary = collectAccount(storage, NOW);
    const item = summary.murals.find((entry) => entry.mural.id === mural.id)!;

    expect(item.assembled).toBe(true);
    expect(item.ink.done).toBe(item.ink.total);
    expect(item.modes.every((mode) => mode.solved === mode.total)).toBe(true);
    expect(summary.totals.sectorsSolved).toBeGreaterThanOrEqual(
      item.modes.reduce((sum, mode) => sum + mode.total, 0),
    );
    expect(summary.totals.muralsAssembled).toBe(1);
    expect(item.hints.used).toBe(1);
    expect(summary.totals.hintsUsed).toBe(1);
  });

  it("экспорт и импорт сохраняют прогресс", () => {
    const source = new MemoryStorage();
    const puzzle = getPuzzle("torii")!;
    const mural = getMural("fuji")!;

    source.setItem(
      puzzleProgressKey(puzzle.id),
      JSON.stringify({
        grid: gridOf(puzzle.solution),
        elapsed: 42,
        won: true,
      }),
    );
    source.setItem(puzzleBestKey(puzzle.id), "40");
    source.setItem(
      puzzleHintsKey(puzzle.id),
      JSON.stringify({ available: 2, nextAt: 0, used: 1 }),
    );
    source.setItem(
      muralProgressKey(mural.id),
      JSON.stringify({
        cells: gridOf(mural.solution),
        updatedAt: new Date(NOW).toISOString(),
      }),
    );
    source.setItem(
      muralHintsKey(mural.id),
      JSON.stringify({ available: 2, nextAt: 0, used: 1 }),
    );

    const exported = buildExport(source, NOW);
    const target = new MemoryStorage();

    applyExport(target, exported);

    const before = collectAccount(source, NOW);
    const after = collectAccount(target, NOW);

    expect(after.totals).toEqual(before.totals);
    expect(after.puzzles.map((item) => item.solved)).toEqual(
      before.puzzles.map((item) => item.solved),
    );
    expect(after.puzzles.find((item) => item.puzzle.id === puzzle.id)?.best).toBe(
      40,
    );
    expect(
      after.murals.find((item) => item.mural.id === mural.id)?.assembled,
    ).toBe(true);
    expect(
      after.murals.find((item) => item.mural.id === mural.id)?.hints.used,
    ).toBe(1);
  });

  it("импорт заменяет прогресс, а не смешивает его", () => {
    const source = new MemoryStorage();
    const lantern = getPuzzle("lantern")!;

    source.setItem(
      puzzleProgressKey(lantern.id),
      JSON.stringify({ grid: gridOf(lantern.solution), elapsed: 5, won: true }),
    );
    source.setItem(
      puzzleHintsKey(lantern.id),
      JSON.stringify({ available: 3, nextAt: 0, used: 0 }),
    );

    const target = new MemoryStorage();
    const sakura = getPuzzle("sakura")!;
    target.setItem(
      puzzleProgressKey(sakura.id),
      JSON.stringify({ grid: gridOf(sakura.solution), elapsed: 5, won: true }),
    );

    applyExport(target, buildExport(source, NOW));

    const sakuraAfter = collectAccount(target, NOW).puzzles.find(
      (item) => item.puzzle.id === sakura.id,
    )!;

    expect(sakuraAfter.solved).toBe(false);
    expect(sakuraAfter.started).toBe(false);
    expect(
      collectAccount(target, NOW).puzzles.find(
        (item) => item.puzzle.id === lantern.id,
      )?.solved,
    ).toBe(true);
  });

  it("отклоняет битые файлы", () => {
    const puzzle = getPuzzle("lantern")!;
    const valid = {
      app: "nonogram",
      version: 1,
      exportedAt: new Date(NOW).toISOString(),
      puzzles: {
        [puzzle.id]: {
          grid: gridOf(puzzle.solution),
          elapsed: 10,
          won: true,
          best: null,
          hints: { available: 3, nextAt: 0, used: 0 },
        },
      },
      murals: {},
    };

    expect(parseExport("не json").ok).toBe(false);
    expect(parseExport(JSON.stringify({ ...valid, version: 2 })).ok).toBe(false);
    expect(
      parseExport(
        JSON.stringify({
          ...valid,
          puzzles: {
            [puzzle.id]: { ...valid.puzzles[puzzle.id], grid: [1, 0] },
          },
        }),
      ).ok,
    ).toBe(false);
    expect(parseExport(JSON.stringify(valid)).ok).toBe(true);
  });

  it("сохраняет выбранный аватар в экспорте", () => {
    const storage = new MemoryStorage();
    storage.setItem(AVATAR_KEY, "avatar-05");

    expect(collectAccount(storage, NOW).avatar).toBe("avatar-05");

    const exported = buildExport(storage, NOW);
    expect(exported.avatar).toBe("avatar-05");

    const target = new MemoryStorage();
    applyExport(target, exported);

    expect(target.getItem(AVATAR_KEY)).toBe("avatar-05");
    expect(collectAccount(target, NOW).avatar).toBe("avatar-05");
  });

  it("игнорирует неизвестный аватар", () => {
    const storage = new MemoryStorage();
    storage.setItem(AVATAR_KEY, "avatar-99");

    expect(collectAccount(storage, NOW).avatar).toBeNull();
  });

  it("понимает старый экспорт без подсказок муралов", () => {
    const mural = getMural("fuji")!;
    const legacy = {
      app: "nonogram",
      version: 1,
      exportedAt: new Date(NOW).toISOString(),
      puzzles: {},
      murals: {
        [mural.id]: {
          cells: gridOf(mural.solution),
          updatedAt: null,
        },
      },
    };

    const parsed = parseExport(JSON.stringify(legacy));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    expect(parsed.data.murals[mural.id].hints).toEqual({
      available: HINT_LIMIT,
      nextAt: 0,
      used: 0,
    });
  });

  it("сброс не трогает язык и тему", () => {
    const storage = new MemoryStorage();
    const puzzle = getPuzzle("wave")!;

    storage.setItem("nonogram:theme", "dark");
    storage.setItem("nonogram:locale", "en");
    storage.setItem(AVATAR_KEY, "avatar-03");
    storage.setItem(
      puzzleProgressKey(puzzle.id),
      JSON.stringify({ grid: gridOf(puzzle.solution), elapsed: 5, won: true }),
    );
    storage.setItem(
      muralHintsKey(getMural("fuji")!.id),
      JSON.stringify({ available: 2, nextAt: 0, used: 1 }),
    );

    resetProgress(storage);

    expect(storage.getItem("nonogram:theme")).toBe("dark");
    expect(storage.getItem("nonogram:locale")).toBe("en");
    expect(storage.has(puzzleProgressKey(puzzle.id))).toBe(false);
    expect(storage.has(puzzleBestKey(puzzle.id))).toBe(false);
    expect(storage.has(puzzleHintsKey(puzzle.id))).toBe(false);
    expect(storage.has(muralHintsKey(getMural("fuji")!.id))).toBe(false);
    expect(storage.getItem(AVATAR_KEY)).toBe("avatar-03");
  });
});

describe("оценки картин в кабинете", () => {
  it("экспорт и импорт переносят оценку, сброс прогресса её сохраняет", () => {
    const fuji = getMural("fuji")!;
    const source = new MemoryStorage();
    const target = new MemoryStorage();

    saveRating(source, fuji.id, 4);
    saveRating(target, fuji.id, 2);

    const exported = buildExport(source, NOW);
    expect(exported.ratings?.[fuji.id]).toBe(4);

    applyExport(target, exported);
    expect(
      collectAccount(target, NOW).murals.find(
        (item) => item.mural.id === fuji.id,
      )?.rating,
    ).toBe(4);

    resetProgress(target);
    expect(collectAccount(target, NOW).murals.find((item) => item.mural.id === fuji.id)?.rating).toBe(4);
  });

  it("старый экспорт без оценок не трогает текущую оценку", () => {
    const fuji = getMural("fuji")!;
    const storage = new MemoryStorage();
    saveRating(storage, fuji.id, 3);

    const exported = buildExport(storage, NOW);
    delete exported.ratings;

    applyExport(storage, exported);
    expect(storage.getItem(ratingKey(fuji.id))).toBe("3");
  });

  it("отклоняет оценку вне диапазона", () => {
    const fuji = getMural("fuji")!;
    const exported = buildExport(new MemoryStorage(), NOW);

    expect(
      parseExport(
        JSON.stringify({
          ...exported,
          ratings: { [fuji.id]: 9 },
        }),
      ).ok,
    ).toBe(false);
  });
});
