import { describe, expect, it } from "vitest";
import { isSolved, runsOf, type Cell } from "@/lib/game";
import { getPuzzle, puzzles, puzzleSizes } from "@/lib/puzzles";

const toGrid = (solution: string[]): Cell[] =>
  solution.flatMap((row) =>
    [...row].map((cell): Cell => (cell === "#" ? 1 : 0)),
  );

const filledLine = (line: string) => [...line].map((cell) => cell === "#");

describe("набор головоломок", () => {
  it("не пустой и с уникальными id", () => {
    expect(puzzles.length).toBeGreaterThan(0);
    const ids = puzzles.map((puzzle) => puzzle.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("у каждой заполнены название, кандзи, печать и сложность", () => {
    for (const puzzle of puzzles) {
      expect(puzzle.ru.length).toBeGreaterThan(0);
      expect(puzzle.en.length).toBeGreaterThan(0);
      expect(puzzle.jp.length).toBeGreaterThan(0);
      expect(puzzle.seal.length).toBeGreaterThan(0);
      expect(["easy", "medium", "hard"]).toContain(puzzle.diff);
    }
  });

  it("решение квадратное и совпадает с заявленным размером", () => {
    for (const puzzle of puzzles) {
      const { solution, size } = puzzle;
      expect(solution.length).toBe(size);
      for (const row of solution) {
        expect(row.length).toBe(size);
        expect(row).toMatch(/^[#.]+$/);
      }
    }
  });

  it("подсказки посчитаны из решения и покрывают все линии", () => {
    for (const puzzle of puzzles) {
      const { solution, size, clues } = puzzle;

      expect(clues.rows.length).toBe(size);
      expect(clues.cols.length).toBe(size);

      solution.forEach((row, index) => {
        expect(clues.rows[index]).toEqual(runsOf(filledLine(row)));
      });

      for (let col = 0; col < size; col += 1) {
        const column = solution.map((row) => row[col]).join("");
        expect(clues.cols[col]).toEqual(runsOf(filledLine(column)));
      }
    }
  });

  it("каждая головоломка решается собственным рисунком", () => {
    for (const puzzle of puzzles) {
      expect(isSolved(toGrid(puzzle.solution), puzzle)).toBe(true);
    }
  });

  it("в каждой есть и тушь, и пустые клетки", () => {
    for (const puzzle of puzzles) {
      const cells = puzzle.solution.join("");
      expect(cells).toContain("#");
      expect(cells).toContain(".");
    }
  });

  it("размеры в фильтре совпадают с реальными", () => {
    const sizes = [...new Set(puzzles.map((puzzle) => puzzle.size))].sort(
      (a, b) => a - b,
    );
    expect(puzzleSizes).toEqual(sizes);
  });

  it("ищет головоломку по id", () => {
    expect(getPuzzle("lantern")?.id).toBe("lantern");
    expect(getPuzzle("unknown")).toBeUndefined();
  });
});
