import type { Cell } from "@/lib/game";
import { parseHintState, type HintState } from "@/lib/hints";
import type { Mural } from "@/lib/murals";

export type HintStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export const muralHintsKey = (id: string) => `nonogram:mural-hints:${id}`;

export function readMuralHints(
  storage: HintStorage | null,
  id: string,
  now: number,
): HintState {
  return parseHintState(storage?.getItem(muralHintsKey(id)) ?? null, now);
}

export function saveMuralHints(
  storage: HintStorage,
  id: string,
  state: HintState,
) {
  storage.setItem(muralHintsKey(id), JSON.stringify(state));
}

export type HintSector = {
  size: number;
  row: number;
  col: number;
};

/** Первая незакрашенная клетка картины; в секторе — только внутри него. */
export function findMuralHintCell(
  mural: Mural,
  cells: Cell[],
  sector?: HintSector,
): number | null {
  const size = mural.size;
  const rowStart = sector ? sector.row * sector.size : 0;
  const rowEnd = sector ? rowStart + sector.size : size;
  const colStart = sector ? sector.col * sector.size : 0;
  const colEnd = sector ? colStart + sector.size : size;

  for (let row = rowStart; row < rowEnd; row += 1) {
    for (let col = colStart; col < colEnd; col += 1) {
      if (mural.solution[row][col] !== "#") continue;
      const index = row * size + col;
      if (cells[index] !== 1) return index;
    }
  }

  return null;
}
