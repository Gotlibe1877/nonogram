export type Difficulty = "easy" | "medium" | "hard";

export type Clues = {
  rows: number[][];
  cols: number[][];
};

export type Puzzle = {
  id: string;
  ru: string;
  en: string;
  jp: string;
  seal: string;
  diff: Difficulty;
  size: number;
  solution: string[];
  clues: Clues;
};

/**
 * Решения — строки по числу клеток. "#" — закрашено, "." — пусто.
 * Из них считаются подсказки, ничего не дублируется вручную.
 */
const solutions = {
  crane: [
    "..#.......",
    ".###......",
    "..#.......",
    "..#.......",
    "..###.....",
    ".#####....",
    "#######...",
    "#######...",
    ".#####....",
    "..##.##...",
  ],
  sakura: [
    "..........",
    "....##....",
    "...####...",
    "..######..",
    ".##.##.##.",
    "..######..",
    "...####...",
    "....##....",
    "..........",
    "..........",
  ],
  wave: [
    "..........",
    ".......##.",
    "......####",
    "....######",
    "..########",
    ".#########",
    "##########",
    "##########",
    ".#######..",
    "..........",
  ],
  torii: [
    "..........",
    "##########",
    ".########.",
    "..........",
    "..######..",
    "..#....#..",
    "..#....#..",
    "..#....#..",
    "..#....#..",
    "..#....#..",
  ],
  koi: [
    "............",
    "......####..",
    "....######..",
    "..##########",
    ".###########",
    "############",
    ".###########",
    "..##########",
    "....######..",
    "......####..",
    "............",
    "............",
  ],
  lantern: [
    "...##...",
    "..####..",
    ".######.",
    "########",
    "#..##..#",
    "#..##..#",
    ".######.",
    "..####..",
  ],
} satisfies Record<string, string[]>;

function runs(line: string): number[] {
  const result: number[] = [];
  let count = 0;

  for (const cell of line) {
    if (cell === "#") {
      count += 1;
    } else if (count > 0) {
      result.push(count);
      count = 0;
    }
  }
  if (count > 0) result.push(count);

  return result.length > 0 ? result : [0];
}

function column(solution: string[], index: number): string {
  return solution.map((row) => row[index]).join("");
}

function makePuzzle(
  meta: Omit<Puzzle, "size" | "clues" | "solution"> & {
    solution: string[];
  },
): Puzzle {
  const { solution } = meta;
  const size = solution.length;
  const width = solution[0].length;

  if (size !== width || solution.some((row) => row.length !== width)) {
    throw new Error(`Puzzle "${meta.id}" is not square`);
  }

  return {
    ...meta,
    size,
    clues: {
      rows: solution.map(runs),
      cols: Array.from({ length: size }, (_, index) =>
        runs(column(solution, index)),
      ),
    },
  };
}

export const puzzles: Puzzle[] = [
  makePuzzle({
    id: "lantern",
    ru: "Фонарь",
    en: "Lantern",
    jp: "灯籠",
    seal: "灯",
    diff: "easy",
    solution: solutions.lantern,
  }),
  makePuzzle({
    id: "sakura",
    ru: "Сакура",
    en: "Sakura",
    jp: "桜",
    seal: "桜",
    diff: "easy",
    solution: solutions.sakura,
  }),
  makePuzzle({
    id: "torii",
    ru: "Тории",
    en: "Torii",
    jp: "鳥居",
    seal: "鳥",
    diff: "easy",
    solution: solutions.torii,
  }),
  makePuzzle({
    id: "crane",
    ru: "Журавль",
    en: "Crane",
    jp: "鶴",
    seal: "鶴",
    diff: "medium",
    solution: solutions.crane,
  }),
  makePuzzle({
    id: "wave",
    ru: "Волна",
    en: "Wave",
    jp: "波",
    seal: "波",
    diff: "medium",
    solution: solutions.wave,
  }),
  makePuzzle({
    id: "koi",
    ru: "Карп",
    en: "Koi",
    jp: "鯉",
    seal: "鯉",
    diff: "hard",
    solution: solutions.koi,
  }),
];

export const puzzleSizes = Array.from(
  new Set(puzzles.map((puzzle) => puzzle.size)),
).sort((a, b) => a - b);

export function getPuzzle(id: string): Puzzle | undefined {
  return puzzles.find((puzzle) => puzzle.id === id);
}
