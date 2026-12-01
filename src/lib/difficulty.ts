/**
 * Мера сложности нонограммы из статьи Batenburg et al.:
 * чередуем горизонтальные и вертикальные проходы Settle, пока картинка
 * не решится; число проходов — сложность. Сектор, который так не решается,
 * требует перебора и считается «не простым».
 */

function runsOf(line: string): number[] {
  const result: number[] = [];
  let run = 0;
  for (const cell of line) {
    if (cell === "#") run += 1;
    else if (run > 0) {
      result.push(run);
      run = 0;
    }
  }
  if (run > 0) result.push(run);
  return result.length > 0 ? result : [0];
}

function clues(rows: string[]): { rows: number[][]; cols: number[][] } {
  const size = rows.length;
  return {
    rows: rows.map(runsOf),
    cols: Array.from({ length: size }, (_, col) =>
      runsOf(rows.map((row) => row[col] ?? ".").join("")),
    ),
  };
}

export type Difficulty = {
  sweeps: number;
  solved: boolean;
};

const UNKNOWN = 0;
const BLACK = 1;
const WHITE = 2;

function lineVariants(length: number, clues: number[]): string[] {
  const variants: string[] = [];
  const line = Array.from({ length }, () => ".");
  const runs = clues.filter((value) => value > 0);

  const place = (index: number, position: number) => {
    if (index === runs.length) {
      variants.push(line.join(""));
      return;
    }
    const rest = runs.slice(index).reduce((sum, value) => sum + value, 0);
    const gaps = runs.length - index - 1;
    for (let start = position; start + rest + gaps <= length; start += 1) {
      for (let k = 0; k < runs[index]; k += 1) line[start + k] = "#";
      place(index + 1, start + runs[index] + 1);
      for (let k = 0; k < runs[index]; k += 1) line[start + k] = ".";
    }
  };

  place(0, 0);
  return variants;
}

export function sectorDifficulty(
  picture: string[],
  givens: { index: number; value: 1 | 2 }[] = [],
): Difficulty {
  const size = picture.length;
  const { rows, cols: columns } = clues(picture);
  const known: number[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => UNKNOWN),
  );

  for (const given of givens) {
    known[Math.floor(given.index / size)][given.index % size] =
      given.value === 1 ? BLACK : WHITE;
  }

  const solved = () => known.every((line) => line.every((cell) => cell !== UNKNOWN));
  const cellAt = (line: string, position: number) =>
    line[position] === "#" ? BLACK : WHITE;

  let sweeps = 0;
  let horizontal = true;

  while (!solved()) {
    let changed = false;

    for (let line = 0; line < size; line += 1) {
      const clues = horizontal ? rows[line] : columns[line];
      const cells = horizontal
        ? known[line]
        : known.map((row) => row[line]);

      const variants = lineVariants(size, clues).filter((variant) =>
        variant
          .split("")
          .every(
            (char, index) =>
              cells[index] === UNKNOWN || cellAt(variant, index) === cells[index],
          ),
      );

      if (variants.length === 0) return { sweeps, solved: false };

      for (let index = 0; index < size; index += 1) {
        if (cells[index] !== UNKNOWN) continue;
        const value = cellAt(variants[0], index);
        if (variants.every((variant) => cellAt(variant, index) === value)) {
          if (horizontal) known[line][index] = value;
          else known[index][line] = value;
          changed = true;
        }
      }
    }

    sweeps += 1;
    horizontal = !horizontal;

    if (!changed) break;
  }

  return { sweeps, solved: solved() };
}
