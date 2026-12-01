import { describe, expect, it } from "vitest";
import type { Cell } from "@/lib/game";
import { HINT_REGENERATE_MS } from "@/lib/hints";
import { getMural } from "@/lib/murals";
import {
  findMuralHintCell,
  muralHintsKey,
  readMuralHints,
  saveMuralHints,
  type HintStorage,
} from "@/lib/mural-hints";

const NOW = 1_800_000_000_000;

class MemoryStorage implements HintStorage {
  private data = new Map<string, string>();

  getItem(key: string) {
    return this.data.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
}

describe("подсказки муралов", () => {
  it("находит первую незакрашенную тушь", () => {
    const mural = getMural("fuji")!;
    const empty = Array<Cell>(mural.width * mural.height).fill(0);
    const first = findMuralHintCell(mural, empty);

    expect(first).not.toBeNull();
    const row = Math.floor(first! / mural.width);
    const col = first! % mural.width;
    expect(mural.solution[row][col]).toBe("#");

    const cells = empty.slice();
    cells[first!] = 1;
    const second = findMuralHintCell(mural, cells);
    expect(second).not.toBe(first);
    expect(second).not.toBeNull();
  });

  it("в секторе не выходит за его границы", () => {
    const mural = getMural("fuji")!;
    const empty = Array<Cell>(mural.width * mural.height).fill(0);
    const size = 5;
    const row = 3;
    const col = 4;
    const index = findMuralHintCell(mural, empty, { size, row, col });

    expect(index).not.toBeNull();
    const foundRow = Math.floor(index! / mural.width);
    const foundCol = index! % mural.width;
    expect(foundRow).toBeGreaterThanOrEqual(row * size);
    expect(foundRow).toBeLessThan(row * size + size);
    expect(foundCol).toBeGreaterThanOrEqual(col * size);
    expect(foundCol).toBeLessThan(col * size + size);
  });

  it("возвращает null, когда вся тушь уже стоит", () => {
    const mural = getMural("fuji")!;
    const cells = mural.solution.flatMap((line) =>
      [...line].map((cell): Cell => (cell === "#" ? 1 : 0)),
    );

    expect(findMuralHintCell(mural, cells)).toBeNull();
  });

  it("читает и сохраняет общий запас", () => {
    const storage = new MemoryStorage();

    expect(readMuralHints(storage, "fuji", NOW)).toEqual({
      available: 3,
      nextAt: 0,
      used: 0,
    });

    saveMuralHints(storage, "fuji", {
      available: 1,
      nextAt: NOW + HINT_REGENERATE_MS,
      used: 2,
    });

    expect(storage.getItem(muralHintsKey("fuji"))).not.toBeNull();
    expect(readMuralHints(storage, "fuji", NOW)).toEqual({
      available: 1,
      nextAt: NOW + HINT_REGENERATE_MS,
      used: 2,
    });
  });
});
