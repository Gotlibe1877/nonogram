import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PNG } from "pngjs";

const MURALS_DIR = "murals";
const OUT_FILE = "src/lib/murals.generated.ts";

const CELL = 10;

function toCell(r, g, b, a) {
  if (a < 128) return ".";
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 128 ? "#" : ".";
}

function sectorStats(rows, sectorSize) {
  const count = rows.length / sectorSize;
  let empty = 0;

  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      let ink = 0;
      for (let r = 0; r < sectorSize; r += 1) {
        for (let c = 0; c < sectorSize; c += 1) {
          if (rows[row * sectorSize + r][col * sectorSize + c] === "#") ink += 1;
        }
      }
      if (ink === 0) empty += 1;
    }
  }

  return { sectors: count * count, empty };
}

function requiredString(meta, key, id) {
  const value = meta[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`murals/${id}/mural.json: поле "${key}" обязательно`);
  }
  return value;
}

const entries = (await readdir(MURALS_DIR, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const murals = [];

for (const id of entries) {
  const jsonPath = join(MURALS_DIR, id, "mural.json");
  const imagePath = join(MURALS_DIR, id, "image.png");

  let meta;
  try {
    meta = JSON.parse(await readFile(jsonPath, "utf8"));
  } catch {
    console.warn(`пропуск ${id}: нет mural.json`);
    continue;
  }

  let png;
  try {
    png = PNG.sync.read(await readFile(imagePath));
  } catch (error) {
    throw new Error(
      `murals/${id}/image.png не читается: ${error.message}. Сохраните картинку как PNG 8 бит/канал.`,
    );
  }

  if (png.width !== png.height) {
    throw new Error(
      `murals/${id}/image.png: нужна квадратная картинка, сейчас ${png.width}×${png.height}`,
    );
  }

  const source = png.width;
  const size = Math.ceil(source / CELL) * CELL;
  const rows = [];

  for (let y = 0; y < size; y += 1) {
    let line = "";
    for (let x = 0; x < size; x += 1) {
      if (x >= source || y >= source) {
        line += ".";
      } else {
        const index = (y * source + x) * 4;
        line += toCell(
          png.data[index],
          png.data[index + 1],
          png.data[index + 2],
          png.data[index + 3],
        );
      }
    }
    rows.push(line);
  }

  const ink = rows.reduce(
    (sum, line) => sum + [...line].filter((cell) => cell === "#").length,
    0,
  );
  // размер всегда кратен 10 — доступны оба режима
  const sectorSizes = [5, 10];

  const stats = sectorSizes
    .map((sectorSize) => {
      const { sectors, empty } = sectorStats(rows, sectorSize);
      return `${sectorSize}×${sectorSize}: ${sectors} секторов, пустых ${empty}`;
    })
    .join("; ");

  console.log(
    `${id}: ${size}×${size}${size !== source ? ` (добито с ${source})` : ""}, туши ${((ink / (size * size)) * 100).toFixed(1)}%; ${stats}`,
  );

  murals.push({
    id,
    ru: requiredString(meta, "ru", id),
    en: requiredString(meta, "en", id),
    jp: requiredString(meta, "jp", id),
    seal: requiredString(meta, "seal", id),
    size,
    sectorSizes,
    solution: rows,
  });
}

const body = murals
  .map((mural) => {
    const rows = mural.solution.map((line) => `        "${line}",`).join("\n");
    return `  {
    id: ${JSON.stringify(mural.id)},
    ru: ${JSON.stringify(mural.ru)},
    en: ${JSON.stringify(mural.en)},
    jp: ${JSON.stringify(mural.jp)},
    seal: ${JSON.stringify(mural.seal)},
    size: ${mural.size},
    sectorSizes: [${mural.sectorSizes.join(", ")}],
    solution: [
${rows}
    ],
  },`;
  })
  .join("\n");

const output = `// Сгенерировано scripts/make-mural.mjs — не править вручную.
// Добавьте картинку в murals/<id>/ и запустите npm run mural.
export const generatedMurals = [
${body}
] as const;
`;

await writeFile(OUT_FILE, output);
console.log(`\nготово: ${murals.length} мурал(ов) → ${OUT_FILE}`);
