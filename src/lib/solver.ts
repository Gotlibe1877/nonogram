/**
 * Небольшой решатель нонограмм: распространение ограничений по строкам
 * и столбцам плюс перебор с ограничением числа решений.
 *
 * Состояние клетки: 0 — неизвестно, 1 — тушь, 2 — пусто.
 *
 * Линия анализируется не перебором всех расстановок, а автоматом:
 * состояние — «сколько групп поставлено и сколько клеток в текущей группе».
 * Это делает проверку больших картин (100–200) реальной.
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

/** Подсказки по строкам и столбцам; картина может быть прямоугольной. */
export function cluesFromRows(rows: string[]): Clues {
  const height = rows.length;
  const width = rows[0]?.length ?? 0;

  return {
    rows: rows.map(runsOf),
    cols: Array.from({ length: width }, (_, col) =>
      runsOf(rows.map((row) => row[col]).join("")),
    ),
  };
}

type LineMachine = {
  count: number;
  start: number;
  onFill: Int16Array;
  onEmpty: Int16Array;
  acceptsEnd: Uint8Array;
};

/**
 * Автомат линии: состояние 0 — все группы поставлены, дальше только пусто.
 * Состояния групп идут блоками по g + 1: r = 0 (между группами) … r = g.
 */
function makeMachine(clue: number[], size: number): LineMachine {
  const groups = clue.filter((value) => value > 0);
  const offsets: number[] = [];
  let count = 1;
  for (const group of groups) {
    offsets.push(count);
    count += group + 1;
  }

  const onFill = new Int16Array(count).fill(-1);
  const onEmpty = new Int16Array(count).fill(-1);
  const acceptsEnd = new Uint8Array(count);

  onEmpty[0] = 0;
  acceptsEnd[0] = 1;

  for (let group = 0; group < groups.length; group += 1) {
    const length = groups[group];
    for (let run = 0; run <= length; run += 1) {
      const id = offsets[group] + run;
      if (run < length) onFill[id] = id + 1;
      if (run === 0) onEmpty[id] = id;
      else if (run === length) {
        onEmpty[id] =
          group + 1 < groups.length ? offsets[group + 1] : 0;
      }
      if (group === groups.length - 1 && run === length) {
        acceptsEnd[id] = 1;
      }
    }
  }

  return {
    count,
    start: groups.length > 0 ? offsets[0] : 0,
    onFill,
    onEmpty,
    acceptsEnd,
  };
}

const machineCache = new Map<string, LineMachine>();

function machineFor(clue: number[], size: number): LineMachine {
  const key = `${size}:${clue.join(",")}`;
  let machine = machineCache.get(key);
  if (!machine) {
    machine = makeMachine(clue, size);
    machineCache.set(key, machine);
  }
  return machine;
}

type Analysis = {
  fill: Uint8Array;
  empty: Uint8Array;
  ok: boolean;
};

/**
 * Какие клетки линии обязаны быть тушью, а какие — пустыми.
 * ok = false, если линия несовместима с подсказкой.
 */
function analyzeLine(clue: number[], line: Uint8Array): Analysis {
  const size = line.length;
  const machine = machineFor(clue, size);
  const states = machine.count;
  const forward: Uint8Array[] = new Array(size + 1);
  forward[0] = new Uint8Array(states);
  forward[0][machine.start] = 1;

  for (let index = 0; index < size; index += 1) {
    const previous = forward[index];
    const next = new Uint8Array(states);
    const value = line[index];

    for (let state = 0; state < states; state += 1) {
      if (!previous[state]) continue;
      if (value !== 2) {
        const target = machine.onFill[state];
        if (target >= 0) next[target] = 1;
      }
      if (value !== 1) {
        const target = machine.onEmpty[state];
        if (target >= 0) next[target] = 1;
      }
    }
    forward[index + 1] = next;
  }

  const end = forward[size];
  let ok = false;
  for (let state = 0; state < states; state += 1) {
    if (end[state] && machine.acceptsEnd[state]) {
      ok = true;
      break;
    }
  }

  const fill = new Uint8Array(size);
  const empty = new Uint8Array(size);
  if (!ok) return { fill, empty, ok };

  const backward: Uint8Array[] = new Array(size + 1);
  backward[size] = new Uint8Array(states);
  for (let state = 0; state < states; state += 1) {
    if (machine.acceptsEnd[state]) backward[size][state] = 1;
  }

  for (let index = size - 1; index >= 0; index -= 1) {
    const next = backward[index + 1];
    const current = new Uint8Array(states);
    const value = line[index];

    for (let state = 0; state < states; state += 1) {
      if (value !== 2) {
        const target = machine.onFill[state];
        if (target >= 0 && next[target]) current[state] = 1;
      }
      if (value !== 1) {
        const target = machine.onEmpty[state];
        if (target >= 0 && next[target]) current[state] = 1;
      }
    }
    backward[index] = current;
  }

  for (let index = 0; index < size; index += 1) {
    const previous = forward[index];
    const next = backward[index + 1];
    const value = line[index];

    for (let state = 0; state < states; state += 1) {
      if (!previous[state]) continue;
      if (value !== 2) {
        const target = machine.onFill[state];
        if (target >= 0 && next[target]) fill[index] = 1;
      }
      if (value !== 1) {
        const target = machine.onEmpty[state];
        if (target >= 0 && next[target]) empty[index] = 1;
      }
    }
  }

  return { fill, empty, ok };
}

function propagate(
  grid: Uint8Array,
  clues: Clues,
  width: number,
  height: number,
): boolean {
  let changed = true;

  while (changed) {
    changed = false;

    for (let row = 0; row < height; row += 1) {
      const line = grid.subarray(row * width, row * width + width);
      const analysis = analyzeLine(clues.rows[row], line);
      if (!analysis.ok) return false;

      for (let col = 0; col < width; col += 1) {
        const value = line[col];
        if (value === 0) {
          if (!analysis.fill[col] && !analysis.empty[col]) return false;
          if (!analysis.empty[col]) {
            line[col] = 1;
            changed = true;
          } else if (!analysis.fill[col]) {
            line[col] = 2;
            changed = true;
          }
        } else if (value === 1 && !analysis.fill[col]) {
          return false;
        } else if (value === 2 && !analysis.empty[col]) {
          return false;
        }
      }
    }

    const column = new Uint8Array(height);
    for (let col = 0; col < width; col += 1) {
      for (let row = 0; row < height; row += 1) {
        column[row] = grid[row * width + col];
      }

      const analysis = analyzeLine(clues.cols[col], column);
      if (!analysis.ok) return false;

      for (let row = 0; row < height; row += 1) {
        const value = column[row];
        if (value === 0) {
          if (!analysis.fill[row] && !analysis.empty[row]) return false;
          if (!analysis.empty[row]) {
            grid[row * width + col] = 1;
            changed = true;
          } else if (!analysis.fill[row]) {
            grid[row * width + col] = 2;
            changed = true;
          }
        } else if (value === 1 && !analysis.fill[row]) {
          return false;
        } else if (value === 2 && !analysis.empty[row]) {
          return false;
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
  width: number,
  height: number,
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

  if (!propagate(grid, clues, width, height)) return;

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
    for (let row = 0; row < height; row += 1) {
      solution.push(
        Array.from(
          grid.subarray(row * width, row * width + width),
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
    search(next, clues, width, height, state);
    if (state.count >= state.limit || state.capped) return;
  }
}

/** Ищет до limit решений. count = 2 при limit = 2 означает «не уникально». */
export function solve(
  clues: Clues,
  options: SolveOptions = {},
): SolveResult {
  const height = clues.rows.length;
  const width = clues.cols.length;

  if (height === 0 || width === 0) {
    throw new Error("Clues must describe a non-empty puzzle");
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

  const grid = new Uint8Array(width * height);
  for (const given of options.givens ?? []) {
    if (given.index >= 0 && given.index < grid.length) {
      grid[given.index] = given.value;
    }
  }

  search(grid, clues, width, height, state);

  return {
    count: state.count,
    capped: state.capped,
    solution: state.solution,
    solutions: state.solutions,
  };
}
