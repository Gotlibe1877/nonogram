/**
 * Небольшой решатель нонограмм: распространение ограничений по строкам
 * и столбцам плюс перебор с ограничением числа решений.
 *
 * Состояние клетки: 0 — неизвестно, 1 — тушь, 2 — пусто.
 */

export type Clues = {
  rows: number[][];
  cols: number[][];
};

export type Given = {
  index: number;
  value: 1 | 2;
};

export type SolveOptions = {
  limit?: number;
  nodeLimit?: number;
  deadline?: number;
  givens?: Given[];
};

export type SolveResult = {
  count: number;
  capped: boolean;
  solution: number[][] | null;
  solutions: number[][][];
};

/** Длины групп в строке; пустая строка даёт [0]. */
export function runsOf(line: string): number[] {
  const result: number[] = [];
  let run = 0;

  for (const cell of line) {
    if (cell === "#") {
      run += 1;
    } else if (run > 0) {
      result.push(run);
      run = 0;
    }
  }
  if (run > 0) result.push(run);

  return result.length > 0 ? result : [0];
}

export function cluesFromRows(rows: string[]): Clues {
  const size = rows.length;
  return {
    rows: rows.map(runsOf),
    cols: Array.from({ length: size }, (_, col) =>
      runsOf(rows.map((row) => row[col]).join("")),
    ),
  };
}

type Analysis = {
  fill: Uint8Array;
  empty: Uint8Array;
};

/**
 * Все допустимые расстановки групп в одной линии при известных клетках.
 * Возвращает, может ли каждая клетка быть тушью и может ли быть пустой.
 */
function analyzeLine(clue: number[], line: Uint8Array): Analysis | null {
  const size = line.length;
  const groups = clue.filter((value) => value > 0);
  const fill = new Uint8Array(size);
  const empty = new Uint8Array(size);
  const mask = new Uint8Array(size);
  let found = false;

  const mark = (value: number) => {
    for (let i = 0; i < size; i += 1) {
      if (mask[i]) fill[i] = 1;
      else empty[i] = 1;
    }
  };

  const place = (group: number, start: number) => {
    if (found) {
      // продолжаем, чтобы собрать все возможные значения клеток
    }

    if (group === groups.length) {
      for (let i = start; i < size; i += 1) {
        if (line[i] === 1) return;
      }
      found = true;
      mark(0);
      return;
    }

    const length = groups[group];

    for (let s = start; s + length <= size; s += 1) {
      let ok = true;

      // всё до группы должно быть пустым
      for (let i = start; i < s; i += 1) {
        if (line[i] === 1) {
          ok = false;
          break;
        }
      }
      if (!ok) break;

      // внутри группы не может быть известных пустых клеток
      for (let i = s; i < s + length; i += 1) {
        if (line[i] === 2) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;

      for (let i = s; i < s + length; i += 1) mask[i] = 1;

      const next = s + length;
      if (group + 1 < groups.length) {
        // между группами обязателен хотя бы один пустой разрыв
        if (next < size && line[next] !== 1) {
          place(group + 1, next + 1);
        }
      } else {
        place(group + 1, next);
      }

      for (let i = s; i < s + length; i += 1) mask[i] = 0;
    }
  };

  place(0, 0);

  return found ? { fill, empty } : null;
}

function propagate(grid: Uint8Array, clues: Clues, size: number): boolean {
  let changed = true;

  while (changed) {
    changed = false;

    for (let row = 0; row < size; row += 1) {
      const line = grid.subarray(row * size, row * size + size);
      const analysis = analyzeLine(clues.rows[row], line);
      if (!analysis) return false;

      for (let col = 0; col < size; col += 1) {
        const value = line[col];
        const canFill = analysis.fill[col] === 1;
        const canEmpty = analysis.empty[col] === 1;

        if (value === 1 && !canFill) return false;
        if (value === 2 && !canEmpty) return false;

        if (value === 0) {
          if (canFill && !canEmpty) {
            line[col] = 1;
            changed = true;
          } else if (!canFill && canEmpty) {
            line[col] = 2;
            changed = true;
          } else if (!canFill && !canEmpty) {
            return false;
          }
        }
      }
    }

    for (let col = 0; col < size; col += 1) {
      const line = new Uint8Array(size);
      for (let row = 0; row < size; row += 1) {
        line[row] = grid[row * size + col];
      }

      const analysis = analyzeLine(clues.cols[col], line);
      if (!analysis) return false;

      for (let row = 0; row < size; row += 1) {
        const value = line[row];
        const canFill = analysis.fill[row] === 1;
        const canEmpty = analysis.empty[row] === 1;

        if (value === 1 && !canFill) return false;
        if (value === 2 && !canEmpty) return false;

        if (value === 0) {
          if (canFill && !canEmpty) {
            grid[row * size + col] = 1;
            changed = true;
          } else if (!canFill && canEmpty) {
            grid[row * size + col] = 2;
            changed = true;
          } else if (!canFill && !canEmpty) {
            return false;
          }
        }
      }
    }
  }

  return true;
}

type State = {
  count: number;
  capped: boolean;
  solution: number[][] | null;
  solutions: number[][][];
  nodes: number;
  limit: number;
  nodeLimit: number;
  deadline: number;
};

function search(
  grid: Uint8Array,
  clues: Clues,
  size: number,
  state: State,
): void {
  if (state.count >= state.limit || state.capped) return;

  state.nodes += 1;
  if (state.nodes > state.nodeLimit) {
    state.capped = true;
    return;
  }
  if (state.deadline > 0 && Date.now() > state.deadline) {
    state.capped = true;
    return;
  }

  if (!propagate(grid, clues, size)) return;

  let unknown = -1;
  for (let index = 0; index < grid.length; index += 1) {
    if (grid[index] === 0) {
      unknown = index;
      break;
    }
  }

  if (unknown === -1) {
    state.count += 1;

    const solution: number[][] = [];
    for (let row = 0; row < size; row += 1) {
      solution.push(
        Array.from(
          grid.subarray(row * size, row * size + size),
          (value) => (value === 1 ? 1 : 0),
        ),
      );
    }

    if (!state.solution) state.solution = solution;
    state.solutions.push(solution);
    return;
  }

  for (const value of [1, 2]) {
    const next = grid.slice();
    next[unknown] = value;
    search(next, clues, size, state);
    if (state.count >= state.limit || state.capped) return;
  }
}

/** Ищет до limit решений. count = 2 при limit = 2 означает «не уникально». */
export function solve(
  clues: Clues,
  options: SolveOptions = {},
): SolveResult {
  const size = clues.rows.length;

  if (size === 0 || clues.cols.length !== size) {
    throw new Error("Clues must describe a square puzzle");
  }

  const state: State = {
    count: 0,
    capped: false,
    solution: null,
    solutions: [],
    nodes: 0,
    limit: options.limit ?? 2,
    nodeLimit: options.nodeLimit ?? 500_000,
    deadline: options.deadline ?? 0,
  };

  const grid = new Uint8Array(size * size);
  for (const given of options.givens ?? []) {
    if (given.index >= 0 && given.index < grid.length) {
      grid[given.index] = given.value;
    }
  }

  search(grid, clues, size, state);

  return {
    count: state.count,
    capped: state.capped,
    solution: state.solution,
    solutions: state.solutions,
  };
}
