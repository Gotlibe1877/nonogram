import { isLineDone, runsOf, type Cell } from "@/lib/game";
import { generatedMurals } from "@/lib/murals.generated";
import { sectorGivens, type MuralGiven } from "@/lib/mural-givens";

export type Mural = {
  id: string;
  ru: string;
  en: string;
  jp: string;
  seal: string;
  width: number;
  height: number;
  sectorSizes: number[];
  /** Портрет: для него допускается тушь до 60%. */
  portrait: boolean;
  /** Хеш решения: прогресс от другой картинки не подходит. */
  signature: string;
  /** Версия рисунка для прогресса, сохранённого до появления подписи. */
  artVersion: number;
  solution: string[];
};

export type Sector = {
  row: number;
  col: number;
  crop: string[];
  clues: { rows: number[][]; cols: number[][] };
  hasInk: boolean;
  solved: boolean;
  givens: MuralGiven[];
};

export const murals: Mural[] = generatedMurals.map((mural) => ({
  ...mural,
  sectorSizes: [...mural.sectorSizes],
  solution: [...mural.solution],
}));

export const getMural = (id: string) =>
  murals.find((mural) => mural.id === id);

export function sectorCrop(
  mural: Mural,
  sectorSize: number,
  row: number,
  col: number,
): string[] {
  const top = row * sectorSize;
  const left = col * sectorSize;
  return mural.solution
    .slice(top, top + sectorSize)
    .map((line) => line.slice(left, left + sectorSize));
}

export function cluesFor(crop: string[]) {
  const size = crop.length;
  return {
    rows: crop.map((line) => runsOf([...line].map((cell) => cell === "#"))),
    cols: Array.from({ length: size }, (_, col) =>
      runsOf(crop.map((line) => line[col] === "#")),
    ),
  };
}

export function buildSectors(
  mural: Mural,
  sectorSize: number,
  cells: Cell[],
): Sector[][] {
  const rowsCount = mural.height / sectorSize;
  const colsCount = mural.width / sectorSize;
  return Array.from({ length: rowsCount }, (_, row) =>
    Array.from({ length: colsCount }, (_, col) => {
      const crop = sectorCrop(mural, sectorSize, row, col);
      return {
        row,
        col,
        crop,
        clues: cluesFor(crop),
        hasInk: crop.some((line) => line.includes("#")),
        solved: isSectorSolved(mural, sectorSize, row, col, cells),
        givens: sectorGivens(mural.id, sectorSize, row, col),
      };
    }),
  );
}

export function isSectorSolved(
  mural: Mural,
  sectorSize: number,
  row: number,
  col: number,
  cells: Cell[],
): boolean {
  const top = row * sectorSize;
  const left = col * sectorSize;

  for (let r = 0; r < sectorSize; r += 1) {
    for (let c = 0; c < sectorSize; c += 1) {
      const needInk = mural.solution[top + r][left + c] === "#";
      const cell = cells[(top + r) * mural.width + left + c];
      if (needInk && cell !== 1) return false;
      if (!needInk && cell === 1) return false;
    }
  }

  return true;
}

export function isMuralSolved(mural: Mural, cells: Cell[]): boolean {
  for (let index = 0; index < cells.length; index += 1) {
    const row = Math.floor(index / mural.width);
    const col = index % mural.width;
    const needInk = mural.solution[row][col] === "#";
    if (needInk && cells[index] !== 1) return false;
    if (!needInk && cells[index] === 1) return false;
  }
  return true;
}

/** Подсказки всей картины; картина может быть прямоугольной. */
export function wholeClues(mural: Mural) {
  return {
    rows: mural.solution.map((line) =>
      runsOf([...line].map((cell) => cell === "#")),
    ),
    cols: Array.from({ length: mural.width }, (_, col) =>
      runsOf(mural.solution.map((line) => line[col] === "#")),
    ),
  };
}

/**
 * Собрана ли картина по подсказкам, а не по одной «эталонной» картинке.
 * Для больших муралов решение может быть неединственным: подходит любое
 * корректное заполнение, поэтому победа считается по линиям.
 */
export function isWholeCluesSolved(
  mural: Mural,
  cells: Cell[],
  clues = wholeClues(mural),
): boolean {
  for (let row = 0; row < mural.height; row += 1) {
    const filled = Array.from(
      { length: mural.width },
      (_, col) => cells[row * mural.width + col] === 1,
    );
    if (!isLineDone(filled, clues.rows[row])) return false;
  }

  for (let col = 0; col < mural.width; col += 1) {
    const filled = Array.from(
      { length: mural.height },
      (_, row) => cells[row * mural.width + col] === 1,
    );
    if (!isLineDone(filled, clues.cols[col])) return false;
  }

  return true;
}


export function inkProgress(mural: Mural, cells: Cell[]) {
  let total = 0;
  let done = 0;

  for (let index = 0; index < cells.length; index += 1) {
    const row = Math.floor(index / mural.width);
    const col = index % mural.width;
    if (mural.solution[row][col] !== "#") continue;
    total += 1;
    if (cells[index] === 1) done += 1;
  }

  return { done, total };
}

export function sectorTotals(mural: Mural, sectors: Sector[][]) {
  const all = sectors.flat();
  const playable = all.filter((sector) => sector.hasInk);
  return {
    total: playable.length,
    solved: playable.filter((sector) => sector.solved).length,
  };
}

export function globalIndex(
  mural: Mural,
  sectorSize: number,
  row: number,
  col: number,
  localRow: number,
  localCol: number,
) {
  return (row * sectorSize + localRow) * mural.width + col * sectorSize + localCol;
}
