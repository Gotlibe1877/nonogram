import { writeFile } from "node:fs/promises";
import { generatedMurals } from "../src/lib/murals.generated.ts";
import { sectorGivens } from "../src/lib/mural-givens.ts";
import { cluesFromRows, solve } from "../src/lib/solver.ts";
import { sectorDifficulty } from "../src/lib/difficulty.ts";

const OUT_FILE = "src/lib/mural-stats.generated.ts";

const SECTOR_NODE_LIMIT = 100_000;
const SECTOR_DEADLINE = 3_000;

function crop(rows, size, row, col) {
  return rows
    .slice(row * size, row * size + size)
    .map((line) => line.slice(col * size, col * size + size));
}

function modeStats(mural, size) {
  const rowsCount = mural.height / size;
  const colsCount = mural.width / size;
  const total = rowsCount * colsCount;

  let empty = 0;
  let unique = 0;
  let ambiguous = 0;
  let unsolvable = 0;
  const sweeps = [];
  let hard = 0;

  for (let row = 0; row < rowsCount; row += 1) {
    for (let col = 0; col < colsCount; col += 1) {
      const sector = crop(mural.solution, size, row, col);
      if (!sector.some((line) => line.includes("#"))) {
        empty += 1;
        continue;
      }

      const result = solve(cluesFromRows(sector), {
        limit: 2,
        nodeLimit: SECTOR_NODE_LIMIT,
        deadline: Date.now() + SECTOR_DEADLINE,
        givens: sectorGivens(mural.id, size, row, col),
      });

      if (result.count === 0) {
        unsolvable += 1;
        continue;
      }
      if (result.count > 1) {
        ambiguous += 1;
        continue;
      }

      unique += 1;
      const difficulty = sectorDifficulty(
        sector,
        sectorGivens(mural.id, size, row, col),
      );
      sweeps.push(difficulty.sweeps);
      if (!difficulty.solved) hard += 1;
    }
  }

  const difficulty =
    sweeps.length > 0
      ? {
          min: Math.min(...sweeps),
          max: Math.max(...sweeps),
          average:
            Math.round(
              (sweeps.reduce((sum, value) => sum + value, 0) / sweeps.length) *
                10,
            ) / 10,
          hard,
        }
      : null;

  return {
    size,
    total,
    empty,
    playable: total - empty,
    unique,
    ambiguous,
    unsolvable,
    difficulty,
  };
}

const stats = generatedMurals.map((mural) => {
  const ink = mural.solution.reduce(
    (sum, line) => sum + [...line].filter((cell) => cell === "#").length,
    0,
  );

  return {
    id: mural.id,
    width: mural.width,
    height: mural.height,
    ink: Math.round((ink / (mural.width * mural.height)) * 1000) / 10,
    modes: mural.sectorSizes.map((size) => modeStats(mural, size)),
  };
});

const body = stats
  .map((mural) => {
    const modes = mural.modes
      .map((mode) => {
        const difficulty = mode.difficulty
          ? `{ min: ${mode.difficulty.min}, max: ${mode.difficulty.max}, average: ${mode.difficulty.average}, hard: ${mode.difficulty.hard} }`
          : "null";

        return `      {
        size: ${mode.size},
        total: ${mode.total},
        empty: ${mode.empty},
        playable: ${mode.playable},
        unique: ${mode.unique},
        ambiguous: ${mode.ambiguous},
        unsolvable: ${mode.unsolvable},
        difficulty: ${difficulty},
      },`;
      })
      .join("\n");

    return `  {
    id: ${JSON.stringify(mural.id)},
    width: ${mural.width},
    height: ${mural.height},
    ink: ${mural.ink},
    modes: [
${modes}
    ],
  },`;
  })
  .join("\n");

const output = `// Сгенерировано scripts/make-stats.mjs — не править вручную.
// Пересчитать: npm run stats (или npm run mural).
import type { MuralStats } from "./mural-stats";

export const generatedMuralStats: MuralStats[] = [
${body}
];
`;

await writeFile(OUT_FILE, output);

for (const mural of stats) {
  const modes = mural.modes
    .map(
      (mode) =>
        `${mode.size}×${mode.size}: ${mode.unique}/${mode.playable} уникальных` +
        (mode.ambiguous > 0 ? `, неоднозначных ${mode.ambiguous}` : "") +
        (mode.unsolvable > 0 ? `, нерешаемых ${mode.unsolvable}` : ""),
    )
    .join("; ");
  console.log(`${mural.id}: ${mural.width}×${mural.height}, туши ${mural.ink}%; ${modes}`);
}

console.log(`\nготово: статистика ${stats.length} мурала(ов) → ${OUT_FILE}`);
