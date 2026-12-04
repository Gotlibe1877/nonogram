import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { PNG } from "pngjs";

const MURALS_DIR = "murals";
const OUT_FILE = "src/lib/murals.generated.ts";

const STEP = 5;

function toCell(r, g, b, a) {
  if (a < 128) return ".";
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 128 ? "#" : ".";
}

function sectorStats(rows, sectorSize) {
  const rowsCount = rows.length / sectorSize;
  const colsCount = rows[0].length / sectorSize;
  let empty = 0;

  for (let row = 0; row < rowsCount; row += 1) {
    for (let col = 0; col < colsCount; col += 1) {
      let ink = 0;
      for (let r = 0; r < sectorSize; r += 1) {
        for (let c = 0; c < sectorSize; c += 1) {
          if (rows[row * sectorSize + r][col * sectorSize + c] === "#") ink += 1;
        }
      }
      if (ink === 0) empty += 1;
    }
  }

  return { sectors: rowsCount * colsCount, empty };
}

function requiredString(meta, key, id) {
  const value = meta[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`murals/${id}/mural.json: поле "${key}" обязательно`);
  }
  return value;
}

function requiredRelease(meta, id) {
  const value = meta.release;
  if (typeof value !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new Error(
      `murals/${id}/mural.json: поле "release" должно быть в формате YYYY-MM`,
    );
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

  const width = Math.ceil(png.width / STEP) * STEP;
  const height = Math.ceil(png.height / STEP) * STEP;
  const rows = [];

  for (let y = 0; y < height; y += 1) {
    let line = "";
    for (let x = 0; x < width; x += 1) {
      if (x >= png.width || y >= png.height) {
        line += ".";
      } else {
        const index = (y * png.width + x) * 4;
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
  const sectorSizes = [5];
  if (width % 10 === 0 && height % 10 === 0) sectorSizes.push(10);

  const stats = sectorSizes
    .map((sectorSize) => {
      const { sectors, empty } = sectorStats(rows, sectorSize);
      return `${sectorSize}×${sectorSize}: ${sectors} секторов, пустых ${empty}`;
    })
    .join("; ");

  const padded =
    width !== png.width || height !== png.height
      ? ` (добито с ${png.width}×${png.height})`
      : "";

  console.log(
    `${id}: ${width}×${height}${padded}, туши ${((ink / (width * height)) * 100).toFixed(1)}%; ${stats}`,
  );

  const portrait = meta.portrait === true;
  const artVersion =
    Number.isInteger(meta.art) && meta.art > 0 ? meta.art : 1;
  const signature = createHash("sha256")
    .update(rows.join("\n"))
    .digest("hex")
    .slice(0, 16);

  murals.push({
    id,
    ru: requiredString(meta, "ru", id),
    en: requiredString(meta, "en", id),
    jp: requiredString(meta, "jp", id),
    seal: requiredString(meta, "seal", id),
    width,
    height,
    sectorSizes,
    portrait,
    release: requiredRelease(meta, id),
    signature,
    artVersion,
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
    width: ${mural.width},
    height: ${mural.height},
    sectorSizes: [${mural.sectorSizes.join(", ")}],
    portrait: ${mural.portrait},
    release: ${JSON.stringify(mural.release)},
    signature: ${JSON.stringify(mural.signature)},
    artVersion: ${mural.artVersion},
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
