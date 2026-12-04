import type { Mural } from "@/lib/murals";

/**
 * Синтетическая картина для проверки механики.
 * Не зависит от реальных муралов: замена картинок её не ломает.
 */
export function makeFixtureMural(): Mural {
  const size = 20;
  const grid = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => "."),
  );

  // По одной клетке в каждом из четырёх секторов 5×5 блока 10×10.
  grid[0][0] = "#";
  grid[0][5] = "#";
  grid[5][0] = "#";
  grid[5][5] = "#";

  return {
    id: "fixture",
    ru: "Фикстура",
    en: "Fixture",
    jp: "試験",
    seal: "試",
    width: size,
    height: size,
    sectorSizes: [5, 10],
    portrait: false,
    release: "2026-11",
    signature: "fixture-signature",
    artVersion: 1,
    solution: grid.map((row) => row.join("")),
  };
}
