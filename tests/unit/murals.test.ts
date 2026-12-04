import { describe, expect, it } from "vitest";
import type { Cell } from "@/lib/game";
import {
  MURAL_GIVENS_ENABLED,
  acceptsAnyWholeSolution,
  gameSectorGivens,
  gameWholeGivens,
  sectorGivens,
  wholeGivens,
} from "@/lib/mural-givens";
import { statsForMural } from "@/lib/mural-stats";
import { cluesFromRows, solve } from "@/lib/solver";
import {
  buildSectors,
  cluesFor,
  getMural,
  globalIndex,
  inkProgress,
  isMuralSolved,
  isSectorSolved,
  isWholeCluesSolved,
  muralTitle,
  murals,
  sectorCrop,
  sectorTotals,
} from "@/lib/murals";
import { makeFixtureMural } from "./mural-fixture";

const fixture = makeFixtureMural();
const empty = () => Array<Cell>(fixture.width * fixture.height).fill(0);

function complete(
  cells: Cell[],
  sectorSize: number,
  row: number,
  col: number,
) {
  for (let r = 0; r < sectorSize; r += 1) {
    for (let c = 0; c < sectorSize; c += 1) {
      const index = globalIndex(fixture, sectorSize, row, col, r, c);
      cells[index] =
        fixture.solution[row * sectorSize + r][col * sectorSize + c] === "#"
          ? 1
          : 2;
    }
  }
}

describe("фикстура механики", () => {
  it("20×20, режется на 16 секторов 5×5 и 4 сектора 10×10", () => {
    expect(fixture.width).toBe(20);
    expect(fixture.height).toBe(20);
    expect(fixture.solution).toHaveLength(20);
    for (const line of fixture.solution) expect(line).toHaveLength(20);
    expect(buildSectors(fixture, 5, empty())).toHaveLength(4);
    expect(buildSectors(fixture, 5, empty())[0]).toHaveLength(4);
    expect(buildSectors(fixture, 10, empty())).toHaveLength(2);
    expect(buildSectors(fixture, 10, empty())[0]).toHaveLength(2);
  });

  it("считает локальные подсказки по вырезанному куску", () => {
    const crop = sectorCrop(fixture, 5, 1, 1);

    expect(crop).toEqual(["#....", ".....", ".....", ".....", "....."]);
    expect(cluesFor(crop)).toEqual({
      rows: [[1], [0], [0], [0], [0]],
      cols: [[1], [0], [0], [0], [0]],
    });
  });
});

describe("мурал «Фудзи»", () => {
  const fuji = getMural("fuji")!;

  it("130×130, квадратный и с двумя размерами секторов", () => {
    expect(fuji.width).toBe(130);
    expect(fuji.height).toBe(130);
    expect(fuji.solution).toHaveLength(130);
    for (const line of fuji.solution) expect(line).toHaveLength(130);
    expect(fuji.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    for (const size of fuji.sectorSizes) {
      const rows = fuji.height / size;
      const cols = fuji.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(fuji, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(fuji.id, size, row, col);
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

describe("решённость сектора", () => {
  it("пустой сектор не решён, пока в нём нет туши", () => {
    const cells = empty();
    expect(isSectorSolved(fixture, 5, 1, 1, cells)).toBe(false);
    cells[globalIndex(fixture, 5, 1, 1, 0, 0)] = 1;
    expect(isSectorSolved(fixture, 5, 1, 1, cells)).toBe(true);
  });

  it("лишняя тушь или крестик на туши ломают сектор", () => {
    const cells = empty();
    cells[globalIndex(fixture, 5, 1, 1, 0, 0)] = 1;

    const extra = cells.slice();
    extra[globalIndex(fixture, 5, 1, 1, 0, 1)] = 1;
    expect(isSectorSolved(fixture, 5, 1, 1, extra)).toBe(false);

    const crossed = cells.slice();
    crossed[globalIndex(fixture, 5, 1, 1, 0, 0)] = 2;
    expect(isSectorSolved(fixture, 5, 1, 1, crossed)).toBe(false);
  });

  it("крестики на пустых клетках не мешают", () => {
    const cells = empty();
    cells[globalIndex(fixture, 5, 1, 1, 0, 0)] = 1;
    cells[globalIndex(fixture, 5, 1, 1, 0, 1)] = 2;
    expect(isSectorSolved(fixture, 5, 1, 1, cells)).toBe(true);
  });
});

describe("общий прогресс между режимами", () => {
  it("решение блока 10×10 отмечает четыре сектора 5×5", () => {
    const cells = empty();
    complete(cells, 10, 0, 0);

    expect(isSectorSolved(fixture, 10, 0, 0, cells)).toBe(true);
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        expect(isSectorSolved(fixture, 5, r, c, cells)).toBe(true);
      }
    }
  });

  it("четыре решённых 5×5 дают решённый 10×10", () => {
    const cells = empty();
    complete(cells, 5, 0, 0);
    complete(cells, 5, 0, 1);
    complete(cells, 5, 1, 0);
    complete(cells, 5, 1, 1);

    expect(isSectorSolved(fixture, 10, 0, 0, cells)).toBe(true);
  });

  it("прогресс клеток сохраняется при смене нарезки", () => {
    const cells = empty();
    complete(cells, 5, 0, 0);
    complete(cells, 5, 0, 1);
    complete(cells, 5, 1, 0);
    complete(cells, 5, 1, 1);

    const fine = sectorTotals(fixture, buildSectors(fixture, 5, cells));
    const coarse = sectorTotals(fixture, buildSectors(fixture, 10, cells));

    expect(fine.solved).toBe(4);
    expect(coarse.solved).toBe(1);
  });
});

describe("прогресс картины", () => {
  it("считает закрашенную тушь", () => {
    const cells = empty();
    const total = inkProgress(fixture, cells).total;
    expect(total).toBe(4);
    expect(inkProgress(fixture, cells).done).toBe(0);

    cells[globalIndex(fixture, 5, 1, 1, 0, 0)] = 1;
    expect(inkProgress(fixture, cells).done).toBe(1);
  });

  it("картина собрана только когда вся тушь на месте", () => {
    const cells = empty();
    for (let index = 0; index < cells.length; index += 1) {
      const row = Math.floor(index / fixture.width);
      const col = index % fixture.width;
      if (fixture.solution[row][col] === "#") cells[index] = 1;
    }

    expect(isMuralSolved(fixture, cells)).toBe(true);

    const missing = cells.slice();
    const firstInk = missing.findIndex((cell) => cell === 1);
    missing[firstInk] = 0;
    expect(isMuralSolved(fixture, missing)).toBe(false);
  });

  it("до сборки показывает японское имя, после — язык интерфейса", () => {
    expect(muralTitle(fixture, false, "ru")).toBe(fixture.jp);
    expect(muralTitle(fixture, false, "en")).toBe(fixture.jp);
    expect(muralTitle(fixture, true, "ru")).toBe(fixture.ru);
    expect(muralTitle(fixture, true, "en")).toBe(fixture.en);
  });

  it("в наборе есть мурал, и он не пустой", () => {
    expect(murals.length).toBeGreaterThan(0);
    expect(fixture.solution.join("")).toContain("#");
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

describe("мурал «Волна»", () => {
  const wave = getMural("wave")!;

  it("50×50 и два размера секторов", () => {
    expect(wave.width).toBe(50);
    expect(wave.height).toBe(50);
    expect(wave.solution).toHaveLength(50);
    for (const line of wave.solution) expect(line).toHaveLength(50);
    expect(wave.sectorSizes).toEqual([5, 10]);
  });

  it("все игровые сектора уникальны с учётом фиксов", () => {
    for (const size of wave.sectorSizes) {
      const rows = wave.height / size;
      const cols = wave.width / size;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const crop = sectorCrop(wave, size, row, col);
          if (!crop.some((line) => line.includes("#"))) continue;

          const givens = sectorGivens(wave.id, size, row, col);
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

  it("в игре фиксы отключены, данные остаются резервом", () => {
    expect(MURAL_GIVENS_ENABLED).toBe(false);
    expect(gameWholeGivens("wave")).toEqual([]);
    expect(gameSectorGivens("wave", 5, 0, 3)).toEqual([]);
    expect(wholeGivens("wave").length).toBeGreaterThan(0);
    expect(sectorGivens("wave", 5, 0, 3).length).toBeGreaterThan(0);
  });

  it("неоднозначный сектор принимает альтернативное решение", () => {
    let found: { row: number; col: number; result: ReturnType<typeof solve> } | null = null;

    for (let row = 0; row < wave.height / 5 && !found; row += 1) {
      for (let col = 0; col < wave.width / 5; col += 1) {
        if (sectorGivens("wave", 5, row, col).length === 0) continue;
        const result = solve(cluesFromRows(sectorCrop(wave, 5, row, col)), {
          limit: 2,
        });
        if (result.solutions.length === 2) {
          found = { row, col, result };
          break;
        }
      }
    }

    expect(found).not.toBeNull();
    const { row, col, result } = found!;
    const cells = Array<Cell>(wave.width * wave.height).fill(0);
    result.solutions[1].forEach((line, r) =>
      line.forEach((value, c) => {
        if (value === 1) {
          cells[globalIndex(wave, 5, row, col, r, c)] = 1;
        }
      }),
    );

    expect(isSectorSolved(wave, 5, row, col, cells)).toBe(true);
  });

  it("вся картина принимает альтернативное решение", () => {
    const result = solve(cluesFromRows(wave.solution), { limit: 2 });
    expect(result.solutions).toHaveLength(2);

    const cells = Array<Cell>(wave.width * wave.height).fill(0);
    result.solutions[1].forEach((line, row) =>
      line.forEach((value, col) => {
        if (value === 1) cells[row * wave.width + col] = 1;
      }),
    );

    expect(isMuralSolved(wave, cells)).toBe(true);
  });

  it("вся картина уникальна с глобальными фиксами", () => {
    const givens = wholeGivens("wave");

    for (const given of givens) {
      const row = Math.floor(given.index / wave.width);
      const col = given.index % wave.width;
      const expected = wave.solution[row][col] === "#" ? 1 : 2;
      expect(given.value, `${row}-${col}`).toBe(expected);
    }

    const result = solve(cluesFromRows(wave.solution), {
      limit: 2,
      nodeLimit: 300_000,
      deadline: Date.now() + 20_000,
      givens,
    });

    expect(result.capped).toBe(false);
    expect(result.count).toBe(1);
  });

  it("победа по подсказкам принимает любое корректное заполнение", () => {
    const cells = wave.solution.flatMap((line) =>
      [...line].map((cell) => (cell === "#" ? 1 : 2) as Cell),
    );

    expect(isWholeCluesSolved(wave, cells)).toBe(true);
    expect(isMuralSolved(wave, cells)).toBe(true);

    const broken = cells.slice();
    const ink = broken.findIndex((cell) => cell === 1);
    broken[ink] = 2;
    expect(isWholeCluesSolved(wave, broken)).toBe(false);
  });

  it("глобальные фиксы совпадают с картинами", () => {
    for (const mural of murals) {
      for (const given of wholeGivens(mural.id)) {
        const row = Math.floor(given.index / mural.width);
        const col = given.index % mural.width;
        const expected = mural.solution[row][col] === "#" ? 1 : 2;
        expect(given.value, `${mural.id}: ${row}-${col}`).toBe(expected);
      }
    }
  });

  it("неединственные полные картины помечены явно", () => {
    expect(acceptsAnyWholeSolution("fuji")).toBe(true);
    expect(acceptsAnyWholeSolution("portrait")).toBe(true);
    expect(acceptsAnyWholeSolution("geisha")).toBe(true);
    expect(acceptsAnyWholeSolution("bouquet")).toBe(true);
    expect(acceptsAnyWholeSolution("samurai")).toBe(true);
    expect(acceptsAnyWholeSolution("torii")).toBe(true);
    expect(acceptsAnyWholeSolution("wave")).toBe(false);
    expect(acceptsAnyWholeSolution("castle")).toBe(false);
  });

  it("для победы не нужно отмечать пустые клетки", () => {
    const cells = wave.solution.flatMap((line) =>
      [...line].map((cell) => (cell === "#" ? 1 : 0) as Cell),
    );

    expect(isWholeCluesSolved(wave, cells)).toBe(true);
  });
});
