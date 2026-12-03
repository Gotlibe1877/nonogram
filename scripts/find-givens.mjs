/**
 * Подбор фиксированных клеток для неоднозначных картин и секторов.
 *
 * Ищет два решения, берёт первую различающуюся клетку, фиксирует её
 * по картине и повторяет, пока решение не станет единственным.
 *
 * Запуск:
 *   npm run givens -- fuji
 *   npm run givens -- fuji --size 10
 *   npm run givens -- fuji --size whole
 *
 * Печатает готовые строки для `src/lib/mural-givens.ts`. Ничего не меняет.
 */
import { generatedMurals } from "../src/lib/murals.generated.ts";
import {
  sectorGivens,
  wholeGivens,
} from "../src/lib/mural-givens.ts";
import { cluesFromRows, solve } from "../src/lib/solver.ts";

const NODE_LIMIT = 500_000;
const DEADLINE = 20_000;
const MAX_GIVENS = 40;

const args = process.argv.slice(2);
let requested = "";
let sizeArg = "all";

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index];

  if (arg === "--size") {
    sizeArg = args[index + 1] ?? "";
    index += 1;
  } else if (!arg.startsWith("--") && !requested) {
    requested = arg;
  }
}

if (!/^(all|whole|\d+)$/.test(sizeArg)) {
  console.error("--size ждёт all, whole или число сектора (5, 10)");
  process.exit(1);
}

function crop(rows, size, row, col) {
  return rows
    .slice(row * size, row * size + size)
    .map((line) => line.slice(col * size, col * size + size));
}

function findExtra(picture, clues, givens) {
  const height = picture.length;
  const width = picture[0]?.length ?? 0;
  const added = [];

  for (let step = 0; step < MAX_GIVENS; step += 1) {
    const result = solve(clues, {
      limit: 2,
      nodeLimit: NODE_LIMIT,
      deadline: Date.now() + DEADLINE,
      givens: [...givens, ...added],
    });

    if (result.capped) return { added, kind: "не проверено" };
    if (result.count === 0) return { added, kind: "нерешаемо" };
    if (result.count === 1) return { added, kind: "unique" };
    if (result.solutions.length < 2) return { added, kind: "не проверено" };

    const [first, second] = result.solutions;
    const taken = new Set([...givens, ...added].map((given) => given.index));
    let index = -1;

    for (let row = 0; row < height && index < 0; row += 1) {
      for (let col = 0; col < width; col += 1) {
        const flat = row * width + col;
        if (!taken.has(flat) && first[row][col] !== second[row][col]) {
          index = flat;
          break;
        }
      }
    }

    if (index < 0) return { added, kind: "не проверено" };

    const row = Math.floor(index / width);
    const col = index % width;
    added.push({
      index,
      value: picture[row][col] === "#" ? 1 : 2,
    });
  }

  return { added, kind: "не проверено" };
}

function checkSite(label, picture, clues, givens, totals) {
  const width = picture[0]?.length ?? 0;
  totals.checked += 1;

  for (const given of givens) {
    const row = Math.floor(given.index / width);
    const col = given.index % width;
    const expected = picture[row][col] === "#" ? 1 : 2;

    if (given.value !== expected) {
      totals.problems += 1;
      console.log(`  ${label}: фикс ${row}-${col} не совпадает с картиной`);
      return;
    }
  }

  const { added, kind } = findExtra(picture, clues, givens);

  if (kind === "unique") {
    totals.ok += 1;
    if (added.length === 0) return;

    totals.fixed += 1;
    totals.added += added.length;
    console.log(`  ${label}: нужно фиксов ${added.length}`);
    for (const given of added) {
      const row = Math.floor(given.index / width);
      const col = given.index % width;
      console.log(
        `    { index: ${given.index}, value: ${given.value} }, // ${row}-${col}`,
      );
    }
    return;
  }

  totals.problems += 1;
  console.log(`  ${label}: ${kind} (добавлено ${added.length})`);
}

const targets = requested
  ? generatedMurals.filter((mural) => mural.id === requested)
  : generatedMurals;

if (targets.length === 0) {
  console.error(`нет картины «${requested}»`);
  process.exit(1);
}

for (const mural of targets) {
  const totals = { checked: 0, ok: 0, fixed: 0, added: 0, problems: 0 };
  console.log(`\n${mural.id} — ${mural.width}×${mural.height}`);

  if (sizeArg === "all" || sizeArg === "whole") {
    checkSite(
      "целиком",
      mural.solution,
      cluesFromRows(mural.solution),
      wholeGivens(mural.id),
      totals,
    );
  }

  for (const size of mural.sectorSizes) {
    if (sizeArg !== "all" && sizeArg !== String(size)) continue;

    const rowsCount = mural.height / size;
    const colsCount = mural.width / size;

    for (let row = 0; row < rowsCount; row += 1) {
      for (let col = 0; col < colsCount; col += 1) {
        const sector = crop(mural.solution, size, row, col);
        if (!sector.some((line) => line.includes("#"))) continue;

        checkSite(
          `${size}×${size} ${row}-${col}`,
          sector,
          cluesFromRows(sector),
          sectorGivens(mural.id, size, row, col),
          totals,
        );
      }
    }
  }

  console.log(
    `  проверено ${totals.checked}: уникально ${totals.ok}, ` +
      `нужны фиксы ${totals.fixed} (клеток ${totals.added}), ` +
      `проблем ${totals.problems}`,
  );
}
