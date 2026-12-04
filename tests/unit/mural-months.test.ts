import { describe, expect, it } from "vitest";
import { formatRelease, groupMuralsByRelease } from "@/lib/mural-months";
import { murals } from "@/lib/murals";

describe("месяцы коллекции", () => {
  it("группирует по месяцу и ставит новые сверху", () => {
    const base = murals[0];
    const items = [
      { ...base, id: "nov-a", release: "2026-11" },
      { ...base, id: "dec-a", release: "2026-12" },
      { ...base, id: "nov-b", release: "2026-11" },
      { ...base, id: "dec-b", release: "2026-12" },
    ];

    const groups = groupMuralsByRelease(items);
    expect(groups.map((group) => group.release)).toEqual([
      "2026-12",
      "2026-11",
    ]);
    expect(groups[0].murals.map((mural) => mural.id)).toEqual([
      "dec-a",
      "dec-b",
    ]);
    expect(groups[1].murals.map((mural) => mural.id)).toEqual([
      "nov-a",
      "nov-b",
    ]);
  });

  it("переводит месяц на русский и английский", () => {
    expect(formatRelease("2026-12", "ru")).toBe("Декабрь 2026");
    expect(formatRelease("2026-11", "ru")).toBe("Ноябрь 2026");
    expect(formatRelease("2026-12", "en")).toBe("December 2026");
  });
});
