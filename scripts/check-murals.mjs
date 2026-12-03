import { generatedMurals } from "../src/lib/murals.generated.ts";
import {
  MURAL_GIVENS_ENABLED,
  acceptsAnyWholeSolution,
  sectorGivens,
  wholeGivens,
} from "../src/lib/mural-givens.ts";
import { cluesFromRows, solve } from "../src/lib/solver.ts";
import { sectorDifficulty } from "../src/lib/difficulty.ts";

const strict = process.argv.includes("--strict");
const strictWhole = process.argv.includes("--strict-whole");
const sectorsOnly = process.argv.includes("--sectors-only");
const unique = process.argv.includes("--unique");
/** Фиксы выключены: неоднозначность — норма, ошибка только нерешаемость. */
const requireUnique = unique || MURAL_GIVENS_ENABLED;

const SECTOR_NODE_LIMIT = 100_000;
const SECTOR_DEADLINE = 3_000;
const WHOLE_NODE_LIMIT = 300_000;
const WHOLE_DEADLINE = 20_000;

function classify(result) {
  if (result.capped) return "unknown";
  if (result.count === 0) return "unsolvable";
  if (result.count === 1) return "unique";
  return "ambiguous";
}

function crop(rows, size, row, col) {
  return rows
    .slice(row * size, row * size + size)
    .map((line) => line.slice(col * size, col * size + size));
}

function checkSectors(mural, size) {
  const rowsCount = mural.height / size;
  const colsCount = mural.width / size;
  const stats = { unique: 0, ambiguous: 0, unsolvable: 0, unknown: 0 };
  const problems = [];
  const difficulties = [];

  for (let row = 0; row < rowsCount; row += 1) {
    for (let col = 0; col < colsCount; col += 1) {
      const sector = crop(mural.solution, size, row, col);
      if (!sector.some((line) => line.includes("#"))) continue;

      const givens = sectorGivens(mural.id, size, row, col);
      for (const given of givens) {
        const expected =
          sector[Math.floor(given.index / size)][given.index % size] === "#"
            ? 1
            : 2;
        if (given.value !== expected) {
          problems.push(`${row}-${col} (фикс не совпадает с картиной)`);
        }
      }

      const result = solve(cluesFromRows(sector), {
        limit: 2,
        nodeLimit: SECTOR_NODE_LIMIT,
        deadline: Date.now() + SECTOR_DEADLINE,
        givens,
      });
      const kind = classify(result);
      stats[kind] += 1;
      if (kind === "unique") {
        difficulties.push(sectorDifficulty(sector, givens));
      }
      if (kind !== "unique" && (kind !== "ambiguous" || requireUnique)) {
        problems.push(`${row}-${col} (${kind})`);
      }
    }
  }

  return { stats, problems, difficulties };
}

let sectorsFailed = false;
let wholeFailed = false;

for (const mural of generatedMurals) {
  console.log(`\n${mural.id} — ${mural.width}×${mural.height}`);

  if (!sectorsOnly) {
    const givens = wholeGivens(mural.id);

    for (const given of givens) {
      const row = Math.floor(given.index / mural.width);
      const col = given.index % mural.width;
      const expected = mural.solution[row][col] === "#" ? 1 : 2;
      if (given.value !== expected) {
        console.log(
          `  вся картина: фикс ${row}-${col} не совпадает с картиной`,
        );
        wholeFailed = true;
      }
    }

    if (!requireUnique && acceptsAnyWholeSolution(mural.id)) {
      console.log(
        `  вся картина: допускается несколько решений (фиксов ${givens.length})`,
      );
    } else {
      const result = solve(cluesFromRows(mural.solution), {
        limit: 2,
        nodeLimit: WHOLE_NODE_LIMIT,
        deadline: Date.now() + WHOLE_DEADLINE,
        givens,
      });
      const kind = classify(result);
      console.log(`  вся картина: ${kind} (фиксов ${givens.length})`);
      if (kind !== "unique" && (kind !== "ambiguous" || requireUnique)) {
        wholeFailed = true;
      }
    }
  }

  for (const size of mural.sectorSizes) {
    const { stats, problems, difficulties } = checkSectors(mural, size);
    const total =
      stats.unique + stats.ambiguous + stats.unsolvable + stats.unknown;
    console.log(
      `  сектора ${size}×${size}: ${total} игровых, ` +
        `уникальных ${stats.unique}, неоднозначных ${stats.ambiguous}, ` +
        `нерешаемых ${stats.unsolvable}, не проверено ${stats.unknown}`,
    );

    if (difficulties.length > 0) {
      const sweeps = difficulties.map((item) => item.sweeps);
      const simple = difficulties.filter((item) => item.solved).length;
      const average =
        sweeps.reduce((sum, value) => sum + value, 0) / sweeps.length;
      console.log(
        `    сложность: ${Math.min(...sweeps)}–${Math.max(...sweeps)} проходов, ` +
          `средняя ${average.toFixed(1)}; не решаются проходами: ${difficulties.length - simple}`,
      );
    }

    if (problems.length > 0) {
      console.log(`    проблемные: ${problems.join(", ")}`);
      if (strict) sectorsFailed = true;
    }
  }
}

if ((strict && sectorsFailed) || (strictWhole && wholeFailed)) {
  console.error("\nесть неоднозначные или нерешаемые места");
  process.exit(1);
}

console.log(
  strict || strictWhole
    ? "\nготово"
    : "\nготово (без --strict проблемы не считаются ошибкой)",
);
