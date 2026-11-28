import { describe, expect, it } from "vitest";
import {
  formatTime,
  isBoardFull,
  isLineDone,
  isSolved,
  runsOf,
  sameRuns,
  wrongCells,
  type Cell,
} from "@/lib/game";
import { puzzles } from "@/lib/puzzles";

const line = (pattern: string) => [...pattern].map((cell) => cell === "#");

const fromSolution = (solution: string[]): Cell[] =>
  solution.flatMap((row) =>
    [...row].map((cell): Cell => (cell === "#" ? 1 : 0)),
  );

describe("runsOf", () => {
  it("считает длины групп", () => {
    expect(runsOf(line("##.#"))).toEqual([2, 1]);
    expect(runsOf(line("#..#"))).toEqual([1, 1]);
    expect(runsOf(line("####"))).toEqual([4]);
  });

  it("пустая линия даёт ноль", () => {
    expect(runsOf(line("...."))).toEqual([0]);
  });

  it("не считает крестики заполненными", () => {
    expect(runsOf([true, false, false, true])).toEqual([1, 1]);
  });
});

describe("sameRuns", () => {
  it("сравнивает группы по порядку", () => {
    expect(sameRuns([1, 2], [1, 2])).toBe(true);
    expect(sameRuns([1, 2], [2, 1])).toBe(false);
    expect(sameRuns([0], [])).toBe(false);
  });
});

describe("isLineDone", () => {
  it("считает линию собранной по подсказке", () => {
    expect(isLineDone(line("###..##."), [3, 2])).toBe(true);
    expect(isLineDone(line("###..##."), [2, 3])).toBe(false);
    expect(isLineDone(line("#......."), [1])).toBe(true);
    expect(isLineDone(line("#......."), [1, 1])).toBe(false);
  });

  it("пустая линия собрана при подсказке 0", () => {
    expect(isLineDone(line("........"), [0])).toBe(true);
    expect(isLineDone(line("........"), [1])).toBe(false);
  });
});

describe("formatTime", () => {
  it("форматирует минуты и секунды", () => {
    expect(formatTime(0)).toBe("00:00");
    expect(formatTime(5)).toBe("00:05");
    expect(formatTime(65)).toBe("01:05");
    expect(formatTime(3599)).toBe("59:59");
    expect(formatTime(3600)).toBe("60:00");
  });
});

describe("isBoardFull", () => {
  it("требует отметку в каждой клетке", () => {
    expect(isBoardFull([1, 2, 1, 2])).toBe(true);
    expect(isBoardFull([2, 2, 2, 2])).toBe(true);
    expect(isBoardFull([1, 0, 2, 2])).toBe(false);
    expect(isBoardFull([0, 0])).toBe(false);
  });
});

describe("wrongCells", () => {
  const solution = ["##.", ".#.", "..#"];

  const toGrid = (rows: string[]): Cell[] =>
    [...rows.join("")].map((mark): Cell =>
      mark === "#" ? 1 : mark === "x" ? 2 : 0,
    );

  it("не находит ошибок в верном рисунке", () => {
    expect(wrongCells(toGrid(solution), solution)).toEqual([]);
    expect(wrongCells(toGrid(["##.", ".#x", "..#"]), solution)).toEqual([]);
  });

  it("лишняя тушь — ошибка", () => {
    expect(wrongCells(toGrid(["###", ".#.", "..#"]), solution)).toEqual([2]);
  });

  it("крестик на месте туши — ошибка", () => {
    expect(wrongCells(toGrid(["#x.", ".#.", "..#"]), solution)).toEqual([1]);
  });

  it("крестик на пустом месте ошибкой не считается", () => {
    expect(wrongCells(toGrid(["##x", ".#.", "..#"]), solution)).toEqual([]);
  });

  it("доска из одних крестиков показывает все клетки туши", () => {
    expect(wrongCells(toGrid(["xxx", "xxx", "xxx"]), solution)).toEqual([
      0, 1, 4, 8,
    ]);
  });

  it("пустая клетка — не ошибка, решение ещё не закончено", () => {
    expect(wrongCells(toGrid(["##.", ".#.", "..#"]), solution)).toEqual([]);
    expect(wrongCells(toGrid(["##.", ".#.", "..."]), solution)).toEqual([]);
  });
});

describe("isSolved", () => {
  const lantern = puzzles.find((puzzle) => puzzle.id === "lantern");

  it("принимает собственное решение головоломки", () => {
    expect(lantern).toBeDefined();
    expect(isSolved(fromSolution(lantern!.solution), lantern!)).toBe(true);
  });

  it("не принимает недостающую или лишнюю клетку", () => {
    const solution = fromSolution(lantern!.solution);
    const missing = solution.slice();
    const filledIndex = missing.indexOf(1);
    missing[filledIndex] = 0;
    expect(isSolved(missing, lantern!)).toBe(false);

    const extra = solution.slice();
    const emptyIndex = extra.indexOf(0);
    extra[emptyIndex] = 1;
    expect(isSolved(extra, lantern!)).toBe(false);
  });

  it("принимает любое заполнение, совпадающее с подсказками", () => {
    const ambiguous = {
      size: 2,
      clues: { rows: [[1], [1]], cols: [[1], [1]] },
    };

    // обе диагонали дают одинаковые подсказки — обе считаются победой
    expect(isSolved([1, 0, 0, 1], ambiguous)).toBe(true);
    expect(isSolved([0, 1, 1, 0], ambiguous)).toBe(true);
  });

  it("не считает крестики заполненными клетками", () => {
    const crossed = {
      size: 2,
      clues: { rows: [[1], [0]], cols: [[1], [0]] },
    };

    expect(isSolved([1, 2, 2, 2], crossed)).toBe(true);
    expect(isSolved([1, 1, 0, 0], crossed)).toBe(false);
  });
});
