import { describe, expect, it } from "vitest";
import { getMural, sectorCrop } from "@/lib/murals";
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
    const mural = getMural("fuji")!;
    const crop = sectorCrop(mural, 5, 9, 3);

    expect(cluesFromRows(crop)).toEqual({
      rows: [[0], [0], [1], [1], [2]],
      cols: [[0], [0], [0], [1], [3]],
    });
  });

  it("реальный сектор решается однозначно", () => {
    const mural = getMural("fuji")!;
    const result = solve(cluesFromRows(sectorCrop(mural, 5, 9, 3)));

    expect(result.count).toBe(1);
    for (const [row, col] of [
      [2, 4],
      [3, 4],
      [4, 3],
      [4, 4],
    ]) {
      expect(result.solution?.[row][col]).toBe(1);
    }
  });
});
