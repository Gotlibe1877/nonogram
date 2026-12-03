import { describe, expect, it } from "vitest";
import { cluesFromRows, solve } from "@/lib/solver";

describe("решатель нонограмм", () => {
  it("находит единственное решение", () => {
    const result = solve(cluesFromRows(["##", ".."]));

    expect(result.count).toBe(1);
    expect(result.capped).toBe(false);
    expect(result.solution).toEqual([
      [1, 1],
      [0, 0],
    ]);
  });

  it("видит две диагонали как два решения", () => {
    const result = solve(cluesFromRows(["#.", ".#"]), { limit: 2 });

    expect(result.count).toBe(2);
  });

  it("возвращает найденные решения", () => {
    const result = solve(cluesFromRows(["#.", ".#"]), { limit: 2 });
    const shapes = result.solutions.map((solution) => solution.flat().join(""));

    expect(shapes.sort()).toEqual(["0110", "1001"]);
    expect(result.solutions[0]).toEqual(result.solution);
  });

  it("подсказка-фикс снимает неоднозначность", () => {
    const result = solve(cluesFromRows(["#.", ".#"]), {
      givens: [{ index: 0, value: 1 }],
    });

    expect(result.count).toBe(1);
    expect(result.solution).toEqual([
      [1, 0],
      [0, 1],
    ]);
  });

  it("пустая доска решается однозначно", () => {
    const result = solve(cluesFromRows(["..", ".."]));

    expect(result.count).toBe(1);
  });

  it("находит противоречивые подсказки", () => {
    const result = solve({
      rows: [[2], [2]],
      cols: [[1], [0]],
    });

    expect(result.count).toBe(0);
    expect(result.capped).toBe(false);
  });

  it("считает локальные подсказки сектора", () => {
    const crop = ["....#", ".....", ".....", ".....", "....."];

    expect(cluesFromRows(crop)).toEqual({
      rows: [[1], [0], [0], [0], [0]],
      cols: [[0], [0], [0], [0], [1]],
    });
  });

  it("понимает прямоугольную картину", () => {
    const clues = cluesFromRows(["#..", "##."]);

    expect(clues.cols).toHaveLength(3);
    const result = solve(clues);
    expect(result.count).toBe(1);
    expect(result.solution).toEqual([
      [1, 0, 0],
      [1, 1, 0],
    ]);
  });

  it("сектор с одной клеткой решается однозначно", () => {
    const crop = ["....#", ".....", ".....", ".....", "....."];
    const result = solve(cluesFromRows(crop));

    expect(result.count).toBe(1);
    expect(result.solution?.[0][4]).toBe(1);
  });
});
