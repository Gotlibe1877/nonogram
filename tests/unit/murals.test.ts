import { describe, expect, it } from "vitest";
import type { Cell } from "@/lib/game";
import { sectorGivens } from "@/lib/mural-givens";
import { isWholeBoardAvailable, statsForMural } from "@/lib/mural-stats";
import { cluesFromRows, solve } from "@/lib/solver";
import {
  buildSectors,
  cluesFor,
  getMural,
  globalIndex,
  inkProgress,
  isMuralSolved,
  isSectorSolved,
  murals,
  sectorCrop,
  sectorTotals,
} from "@/lib/murals";

const mural = getMural("fuji")!;
const empty = () => Array<Cell>(mural.width * mural.height).fill(0);

function complete(
  cells: Cell[],
  sectorSize: number,
  row: number,
  col: number,
) {
  for (let r = 0; r < sectorSize; r += 1) {
    for (let c = 0; c < sectorSize; c += 1) {
      const index = globalIndex(mural, sectorSize, row, col, r, c);
      cells[index] = mural.solution[row * sectorSize + r][col * sectorSize + c] === "#" ? 1 : 2;
    }
  }
}

describe("мурал «Фудзи»", () => {
  it("130×130, квадратный и с двумя размерами секторов", () => {
    expect(mural.width).toBe(130);
    expect(mural.height).toBe(130);
    expect(mural.solution).toHaveLength(130);
    for (const line of mural.solution) expect(line).toHaveLength(130);
    expect(mural.sectorSizes).toEqual([5, 10]);
  });

  it("режется на 676 секторов 5×5 и 169 секторов 10×10", () => {
    expect(buildSectors(mural, 5, empty())).toHaveLength(26);
    expect(buildSectors(mural, 5, empty())[0]).toHaveLength(26);
    expect(buildSectors(mural, 10, empty())).toHaveLength(13);
    expect(buildSectors(mural, 10, empty())[0]).toHaveLength(13);
  });

  it("считает локальные подсказки по вырезанному куску", () => {
    const crop = sectorCrop(mural, 5, 1, 0);
    expect(crop).toEqual(["....#", ".....", ".....", ".....", "....."]);
    expect(cluesFor(crop)).toEqual({
      rows: [[1], [0], [0], [0], [0]],
      cols: [[0], [0], [0], [0], [1]],
    });
  });
});

describe("решённость сектора", () => {
  it("пустой сектор не решён, пока в нём нет туши", () => {
    const cells = empty();
    expect(isSectorSolved(mural, 5, 1, 0, cells)).toBe(false);
    cells[globalIndex(mural, 5, 1, 0, 0, 4)] = 1;
    expect(isSectorSolved(mural, 5, 1, 0, cells)).toBe(true);
  });

  it("лишняя тушь или крестик на туши ломают сектор", () => {
    const cells = empty();
    cells[globalIndex(mural, 5, 1, 0, 0, 4)] = 1;

    const extra = cells.slice();
    extra[globalIndex(mural, 5, 1, 0, 0, 0)] = 1;
    expect(isSectorSolved(mural, 5, 1, 0, extra)).toBe(false);

    const crossed = cells.slice();
    crossed[globalIndex(mural, 5, 1, 0, 0, 4)] = 2;
    expect(isSectorSolved(mural, 5, 1, 0, crossed)).toBe(false);
  });

  it("крестики на пустых клетках не мешают", () => {
    const cells = empty();
    cells[globalIndex(mural, 5, 1, 0, 0, 4)] = 1;
    cells[globalIndex(mural, 5, 1, 0, 0, 0)] = 2;
    expect(isSectorSolved(mural, 5, 1, 0, cells)).toBe(true);
  });
});

describe("общий прогресс между режимами", () => {
  it("решение блока 10×10 отмечает четыре сектора 5×5", () => {
    const cells = empty();
    complete(cells, 10, 1, 2);

    expect(isSectorSolved(mural, 10, 1, 2, cells)).toBe(true);
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        expect(isSectorSolved(mural, 5, 2 + r, 4 + c, cells)).toBe(true);
      }
    }
  });

  it("четыре решённых 5×5 дают решённый 10×10", () => {
    const cells = empty();
    complete(cells, 5, 2, 4);
    complete(cells, 5, 2, 5);
    complete(cells, 5, 3, 4);
    complete(cells, 5, 3, 5);

    expect(isSectorSolved(mural, 10, 1, 2, cells)).toBe(true);
  });

  it("прогресс клеток сохраняется при смене нарезки", () => {
    const cells = empty();
    complete(cells, 5, 12, 12);
    complete(cells, 5, 12, 13);
    complete(cells, 5, 13, 12);
    complete(cells, 5, 13, 13);

    const fine = sectorTotals(mural, buildSectors(mural, 5, cells));
    const coarse = sectorTotals(mural, buildSectors(mural, 10, cells));

    expect(fine.solved).toBe(4);
    expect(coarse.solved).toBe(1);
  });
});

describe("прогресс картины", () => {
  it("считает закрашенную тушь", () => {
    const cells = empty();
    const total = inkProgress(mural, cells).total;
    expect(total).toBeGreaterThan(0);
    expect(inkProgress(mural, cells).done).toBe(0);

    cells[globalIndex(mural, 5, 1, 0, 0, 4)] = 1;
    expect(inkProgress(mural, cells).done).toBe(1);
  });

  it("картина собрана только когда вся тушь на месте", () => {
    const cells = empty();
    for (let index = 0; index < cells.length; index += 1) {
      const row = Math.floor(index / mural.width);
      const col = index % mural.width;
      if (mural.solution[row][col] === "#") cells[index] = 1;
    }

    expect(isMuralSolved(mural, cells)).toBe(true);

    const missing = cells.slice();
    const firstInk = missing.findIndex((cell) => cell === 1);
    missing[firstInk] = 0;
    expect(isMuralSolved(mural, missing)).toBe(false);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    for (const size of mural.sectorSizes) {
      const rows = mural.height / size;
      const cols = mural.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(mural, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(mural.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });

  it("в наборе есть мурал, и он не пустой", () => {
    expect(murals.length).toBeGreaterThan(0);
    expect(mural.solution.join("")).toContain("#");
  });
});

describe("мурал «Портрет»", () => {
  it("200×200, квадратный, с двумя размерами секторов", () => {
    const portrait = getMural("portrait")!;

    expect(portrait.width).toBe(200);
    expect(portrait.height).toBe(200);
    expect(portrait.solution).toHaveLength(200);
    for (const line of portrait.solution) expect(line).toHaveLength(200);
    expect(portrait.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const portrait = getMural("portrait")!;

    for (const size of portrait.sectorSizes) {
      const rows = portrait.height / size;
      const cols = portrait.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(portrait, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(portrait.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Спорткар»", () => {
  it("170×60, неквадратный, с двумя размерами секторов", () => {
    const car = getMural("car")!;

    expect(car.width).toBe(170);
    expect(car.height).toBe(60);
    expect(car.solution).toHaveLength(60);
    for (const line of car.solution) expect(line).toHaveLength(170);
    expect(car.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const car = getMural("car")!;

    for (const size of car.sectorSizes) {
      const rows = car.height / size;
      const cols = car.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(car, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(car.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Замок»", () => {
  it("100×100, квадратный, с двумя размерами секторов", () => {
    const castle = getMural("castle")!;

    expect(castle.width).toBe(100);
    expect(castle.height).toBe(100);
    expect(castle.solution).toHaveLength(100);
    for (const line of castle.solution) expect(line).toHaveLength(100);
    expect(castle.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const castle = getMural("castle")!;

    for (const size of castle.sectorSizes) {
      const rows = castle.height / size;
      const cols = castle.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(castle, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(castle.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Самурай»", () => {
  it("190×190, квадратный, с двумя размерами секторов", () => {
    const samurai = getMural("samurai")!;

    expect(samurai.width).toBe(190);
    expect(samurai.height).toBe(190);
    expect(samurai.solution).toHaveLength(190);
    for (const line of samurai.solution) expect(line).toHaveLength(190);
    expect(samurai.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const samurai = getMural("samurai")!;

    for (const size of samurai.sectorSizes) {
      const rows = samurai.height / size;
      const cols = samurai.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(samurai, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(samurai.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("статистика муралов", () => {
  it("есть для каждой картины и сходится по числам", () => {
    for (const item of murals) {
      const stats = statsForMural(item.id);
      expect(stats, item.id).toBeDefined();

      expect(stats!.width).toBe(item.width);
      expect(stats!.height).toBe(item.height);
      expect(stats!.modes.map((mode) => mode.size)).toEqual(item.sectorSizes);

      const ink = item.solution.reduce(
        (sum, line) => sum + [...line].filter((cell) => cell === "#").length,
        0,
      );
      expect(stats!.ink).toBeCloseTo((ink / (item.width * item.height)) * 100, 1);

      for (const mode of stats!.modes) {
        expect(mode.total).toBe(
          (item.width / mode.size) * (item.height / mode.size),
        );
        expect(mode.empty + mode.playable).toBe(mode.total);
        expect(mode.unique + mode.ambiguous + mode.unsolvable).toBe(
          mode.playable,
        );
      }
    }
  });

  it("режим «Целиком» только для небольших картин", () => {
    expect(isWholeBoardAvailable(50, 50)).toBe(true);
    expect(isWholeBoardAvailable(50, 51)).toBe(false);
    expect(isWholeBoardAvailable(200, 200)).toBe(false);
  });
});

describe("мурал «Гейша»", () => {
  it("200×200, квадратный, с двумя размерами секторов", () => {
    const geisha = getMural("geisha")!;

    expect(geisha.width).toBe(200);
    expect(geisha.height).toBe(200);
    expect(geisha.solution).toHaveLength(200);
    for (const line of geisha.solution) expect(line).toHaveLength(200);
    expect(geisha.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const geisha = getMural("geisha")!;

    for (const size of geisha.sectorSizes) {
      const rows = geisha.height / size;
      const cols = geisha.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(geisha, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(geisha.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Букет»", () => {
  it("200×200, квадратный, с двумя размерами секторов", () => {
    const bouquet = getMural("bouquet")!;

    expect(bouquet.width).toBe(200);
    expect(bouquet.height).toBe(200);
    expect(bouquet.solution).toHaveLength(200);
    for (const line of bouquet.solution) expect(line).toHaveLength(200);
    expect(bouquet.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const bouquet = getMural("bouquet")!;

    for (const size of bouquet.sectorSizes) {
      const rows = bouquet.height / size;
      const cols = bouquet.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(bouquet, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(bouquet.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Собака»", () => {
  it("100×100, квадратный, с двумя размерами секторов", () => {
    const dog = getMural("dog")!;

    expect(dog.width).toBe(100);
    expect(dog.height).toBe(100);
    expect(dog.solution).toHaveLength(100);
    for (const line of dog.solution) expect(line).toHaveLength(100);
    expect(dog.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const dog = getMural("dog")!;

    for (const size of dog.sectorSizes) {
      const rows = dog.height / size;
      const cols = dog.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(dog, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(dog.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});

describe("мурал «Кошка»", () => {
  it("100×100, квадратный, с двумя размерами секторов", () => {
    const cat = getMural("cat")!;

    expect(cat.width).toBe(100);
    expect(cat.height).toBe(100);
    expect(cat.solution).toHaveLength(100);
    for (const line of cat.solution) expect(line).toHaveLength(100);
    expect(cat.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    const cat = getMural("cat")!;

    for (const size of cat.sectorSizes) {
      const rows = cat.height / size;
      const cols = cat.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(cat, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(cat.id, size, row, col);
          for (const given of givens) {
            const expected =
              crop[Math.floor(given.index / size)][given.index % size] === "#"
                ? 1
                : 2;
            expect(given.value, `${size} ${row}-${col}`).toBe(expected);
          }

          const result = solve(cluesFromRows(crop), {
            limit: 2,
            givens,
          });
          expect(result.count, `${size} ${row}-${col}`).toBe(1);
        }
      }
    }
  });
});
