import type { Puzzle } from "@/lib/puzzles";

export type Cell = 0 | 1 | 2;

export function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

/** Длины подряд идущих закрашенных клеток; пустая линия даёт [0]. */
export function runsOf(filled: boolean[]): number[] {
  const result: number[] = [];
  let run = 0;

  for (const value of filled) {
    if (value) {
      run += 1;
    } else if (run > 0) {
      result.push(run);
      run = 0;
    }
  }
  if (run > 0) result.push(run);

  return result.length > 0 ? result : [0];
}

export function sameRuns(left: number[], right: number[]) {
  return (
    left.length === right.length && left.every((value, i) => value === right[i])
  );
}

/** Все клетки отмечены — тушью или крестиком. */
export function isBoardFull(grid: Cell[]) {
  return grid.every((cell) => cell !== 0);
}

/**
 * Клетки, которые противоречат задуманной картине:
 * лишняя тушь и крестик там, где должна быть тушь.
 * Пустая клетка ошибкой не считается — решение ещё не закончено.
 */
export function wrongCells(grid: Cell[], solution: string[]): number[] {
  const target = solution.join("");
  const result: number[] = [];

  for (let index = 0; index < grid.length; index += 1) {
    const needInk = target[index] === "#";
    if (
      (grid[index] === 1 && !needInk) ||
      (grid[index] === 2 && needInk)
    ) {
      result.push(index);
    }
  }

  return result;
}

/** Линия собрана: её группы совпадают с подсказкой. */
export function isLineDone(filled: boolean[], clue: number[]) {
  return sameRuns(runsOf(filled), clue);
}

/**
 * Победа засчитывается по совпадению с подсказками, а не с одной
 * «эталонной» картинкой: подходит любое корректное заполнение.
 */
export function isSolved(
  grid: Cell[],
  puzzle: Pick<Puzzle, "size" | "clues">,
): boolean {
  const { size, clues } = puzzle;

  for (let row = 0; row < size; row += 1) {
    const filled = Array.from(
      { length: size },
      (_, col) => grid[row * size + col] === 1,
    );
    if (!sameRuns(runsOf(filled), clues.rows[row])) return false;
  }

  for (let col = 0; col < size; col += 1) {
    const filled = Array.from(
      { length: size },
      (_, row) => grid[row * size + col] === 1,
    );
    if (!sameRuns(runsOf(filled), clues.cols[col])) return false;
  }

  return true;
}
