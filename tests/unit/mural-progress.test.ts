import { describe, expect, it } from "vitest";
import type { Cell } from "@/lib/game";
import { getMural } from "@/lib/murals";
import {
  muralProgressPayload,
  parseMuralProgress,
} from "@/lib/mural-progress";

function emptyCells(mural = getMural("dog")!) {
  return Array<Cell>(mural.width * mural.height).fill(0);
}

describe("прогресс мурала и версия картинки", () => {
  it("новая запись с подписью принимается", () => {
    const mural = getMural("dog")!;
    const payload = muralProgressPayload(mural, emptyCells(mural));
    const parsed = parseMuralProgress(mural, payload);

    expect(parsed.stale).toBe(false);
    expect(parsed.cells).toHaveLength(mural.width * mural.height);
    expect(parsed.updatedAt).toBe(payload.updatedAt);
  });

  it("подпись другой картинки того же размера отбрасывается", () => {
    const castle = getMural("castle")!;
    const dog = getMural("dog")!;
    const payload = muralProgressPayload(castle, emptyCells(castle));
    const parsed = parseMuralProgress(dog, payload);

    expect(parsed.stale).toBe(true);
    expect(parsed.cells).toBeNull();
    expect(parsed.updatedAt).toBeNull();
  });

  it("старая запись без подписи принимается для неизменённой картинки", () => {
    const mural = getMural("dog")!;
    const parsed = parseMuralProgress(mural, { cells: emptyCells(mural) });

    expect(parsed.stale).toBe(false);
    expect(parsed.cells).not.toBeNull();
  });

  it("старая запись без подписи отбрасывается для изменённой картинки", () => {
    const mural = getMural("bouquet")!;
    const parsed = parseMuralProgress(mural, { cells: emptyCells(mural) });

    expect(mural.artVersion).toBeGreaterThan(1);
    expect(parsed.stale).toBe(true);
    expect(parsed.cells).toBeNull();
  });

  it("запись без подписи, но с текущей artVersion принимается", () => {
    const mural = getMural("bouquet")!;
    const parsed = parseMuralProgress(mural, {
      cells: emptyCells(mural),
      artVersion: mural.artVersion,
    });

    expect(parsed.stale).toBe(false);
    expect(parsed.cells).not.toBeNull();
  });

  it("чужая artVersion отбрасывается", () => {
    const mural = getMural("dog")!;
    const parsed = parseMuralProgress(mural, {
      cells: emptyCells(mural),
      artVersion: 2,
    });

    expect(parsed.stale).toBe(true);
    expect(parsed.cells).toBeNull();
  });

  it("битые клетки игнорируются без пометки stale", () => {
    const mural = getMural("dog")!;

    expect(
      parseMuralProgress(mural, { cells: [0, 1, 2] }).cells,
    ).toBeNull();
    expect(
      parseMuralProgress(mural, { cells: Array(4).fill(9) }).cells,
    ).toBeNull();
    expect(parseMuralProgress(mural, null).cells).toBeNull();
  });

  it("запись содержит подпись и версию рисунка", () => {
    const mural = getMural("bouquet")!;
    const payload = muralProgressPayload(mural, emptyCells(mural));

    expect(payload.signature).toBe(mural.signature);
    expect(payload.artVersion).toBe(mural.artVersion);
  });
});
