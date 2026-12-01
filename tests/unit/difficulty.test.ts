import { describe, expect, it } from "vitest";
import { sectorDifficulty } from "../../src/lib/difficulty";

describe("сложность сектора по проходам", () => {
  it("полностью чёрный сектор решается одним проходом", () => {
    const sector = ["##", "##"];

    expect(sectorDifficulty(sector)).toEqual({ sweeps: 1, solved: true });
  });

  it("одиночная клетка требует двух проходов", () => {
    const sector = ["#.", ".."];

    expect(sectorDifficulty(sector)).toEqual({ sweeps: 2, solved: true });
  });

  it("диагональ без фикса не решается проходами", () => {
    const sector = ["#.", ".#"];
    const result = sectorDifficulty(sector);

    expect(result.solved).toBe(false);
  });

  it("фикс снимает неоднозначность диагонали", () => {
    const sector = ["#.", ".#"];
    const result = sectorDifficulty(sector, [{ index: 1, value: 2 }]);

    expect(result.solved).toBe(true);
    expect(result.sweeps).toBeGreaterThan(0);
  });

  it("пустой сектор решается первым проходом", () => {
    const sector = ["..", ".."];

    expect(sectorDifficulty(sector)).toEqual({ sweeps: 1, solved: true });
  });
});
