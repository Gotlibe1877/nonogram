import { describe, expect, it } from "vitest";
import type { AccountExport } from "@/lib/account";
import { mergeAccountExports } from "@/lib/sync";

const hints = { available: 3, nextAt: 0, used: 0 };

function base(): AccountExport {
  return {
    app: "nonogram",
    version: 1,
    exportedAt: "2026-12-05T10:00:00.000Z",
    avatar: null,
    puzzles: {},
    murals: {},
    ratings: {},
  };
}

describe("слияние облачного прогресса", () => {
  it("берёт более новый мурал по updatedAt", () => {
    const local = base();
    const remote = base();
    local.murals.fuji = {
      cells: [1],
      updatedAt: "2026-12-05T10:00:00.000Z",
      hints,
    };
    remote.murals.fuji = {
      cells: [2],
      updatedAt: "2026-12-05T11:00:00.000Z",
      hints,
    };

    expect(mergeAccountExports(local, remote).murals.fuji.cells).toEqual([2]);
  });

  it("предпочитает решённую головоломку и лучший результат", () => {
    const local = base();
    const remote = base();
    local.puzzles.fuji = {
      grid: [1],
      elapsed: 100,
      won: false,
      best: 90,
      hints,
    };
    remote.puzzles.fuji = {
      grid: [1],
      elapsed: 80,
      won: true,
      best: 70,
      hints,
    };

    expect(mergeAccountExports(local, remote).puzzles.fuji).toMatchObject({
      won: true,
      elapsed: 80,
      best: 70,
    });
  });

  it("сохраняет максимум рейтинга и локальный аватар", () => {
    const local = base();
    const remote = base();
    local.avatar = "avatar-01";
    local.ratings = { fuji: 3 };
    remote.ratings = { fuji: 5 };

    const merged = mergeAccountExports(local, remote);
    expect(merged.avatar).toBe("avatar-01");
    expect(merged.ratings?.fuji).toBe(5);
  });
});
