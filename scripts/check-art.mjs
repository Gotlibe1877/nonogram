import { readFile } from "node:fs/promises";
import { PNG } from "pngjs";
import { generatedMurals } from "../src/lib/murals.generated.ts";
import { generatedMuralStats } from "../src/lib/mural-stats.generated.ts";
import {
  MURAL_GIVENS_ENABLED,
  sectorGivensMap,
} from "../src/lib/mural-givens.ts";

const INK_MIN = 45;
const INK_MAX = 55;
const PORTRAIT_INK_MAX = 60;
const FIX_SHARE_MAX = 10;
const FIX_MAX = { 5: 2, 10: 6 };
const MID_GRAY_MAX = 2;
const ISOLATED_MAX = 0.5;
const strict = process.argv.includes("--strict");

const exceptions = JSON.parse(
  await readFile(new URL("./art-exceptions.json", import.meta.url), "utf8"),
);

async function imageStats(path) {
  const png = PNG.sync.read(await readFile(path));
  const { width, height, data } = png;
  const total = width * height;
  const dark = new Uint8Array(total);
  let mid = 0;

  for (let index = 0; index < total; index += 1) {
    const offset = index * 4;
    const alpha = data[offset + 3];
    const luminance =
      0.2126 * data[offset] +
      0.7152 * data[offset + 1] +
      0.0722 * data[offset + 2];

    if (alpha >= 128 && luminance >= 96 && luminance <= 160) mid += 1;
    dark[index] = alpha >= 128 && luminance < 128 ? 1 : 0;
  }

  let isolated = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!dark[y * width + x]) continue;
      let neighbours = 0;
      for (let dy = -1; dy <= 1 && neighbours === 0; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          if (dark[ny * width + nx]) {
            neighbours += 1;
            break;
          }
        }
      }
      if (neighbours === 0) isolated += 1;
    }
  }

  return {
    mid: (mid / total) * 100,
    isolated: (isolated / total) * 100,
  };
}

const errors = [];
const warnings = [];

for (const mural of generatedMurals) {
  const stats = generatedMuralStats.find((item) => item.id === mural.id);
  const image = await imageStats(`murals/${mural.id}/image.png`);
  const exception = exceptions[mural.id];
  const exceptionFresh = exception?.signature === mural.signature;
  const allowed = new Set(exceptionFresh ? exception.allow : []);
  const violations = [];

  const add = (code, message) => violations.push({ code, message });

  if (stats.ink < INK_MIN) {
    add("ink-low", `тушь ${stats.ink}% — ниже ${INK_MIN}%`);
  }
  const inkMax = mural.portrait ? PORTRAIT_INK_MAX : INK_MAX;
  if (stats.ink > inkMax) {
    add("ink-high", `тушь ${stats.ink}% — выше ${inkMax}%`);
  }

  if (mural.width % 5 !== 0 || mural.height % 5 !== 0) {
    add("size-step", `размер ${mural.width}×${mural.height} не кратен 5`);
  }

  if (MURAL_GIVENS_ENABLED) {
    for (const size of mural.sectorSizes) {
      const mode = stats.modes.find((item) => item.size === size);
      const sectorMap = sectorGivensMap[mural.id]?.[size] ?? {};
      const entries = Object.values(sectorMap);
      const max = entries.reduce((value, list) => Math.max(value, list.length), 0);
      const share =
        mode.playable > 0 ? (entries.length / mode.playable) * 100 : 0;

      if (max > FIX_MAX[size]) {
        add(
          `fixes-${size}`,
          `${size}×${size}: ${max} фиксов в секторе — больше ${FIX_MAX[size]}`,
        );
      }
      const allowedFixed = Math.max(
        Math.ceil(mode.playable * (FIX_SHARE_MAX / 100)),
        mode.playable < 30 ? 3 : 0,
      );
      if (entries.length > allowedFixed) {
        add(
          `fix-share-${size}`,
          `${size}×${size}: ${share.toFixed(1)}% секторов с фиксами — больше ${FIX_SHARE_MAX}% (или 3 для малых режимов)`,
        );
      }
    }
  }

  if (image.mid > MID_GRAY_MAX) {
    add(
      "noise-mid",
      `полутонов ${image.mid.toFixed(1)}% — больше ${MID_GRAY_MAX}%`,
    );
  }
  if (image.isolated > ISOLATED_MAX) {
    add(
      "noise-isolated",
      `одиночных пикселей ${image.isolated.toFixed(2)}% — больше ${ISOLATED_MAX}%`,
    );
  }

  if (violations.length === 0) {
    console.log(`${mural.id}: ок`);
    continue;
  }

  const hard = [];
  const soft = [];

  for (const violation of violations) {
    if (allowed.has(violation.code)) {
      soft.push(`  ⚠ ${violation.code}: ${violation.message}`);
      warnings.push(`${mural.id}/${violation.code}`);
    } else {
      hard.push(`  ✗ ${violation.code}: ${violation.message}`);
      errors.push(`${mural.id}/${violation.code}`);
    }
  }

  console.log(`${mural.id}:`);
  for (const line of soft) console.log(line);
  for (const line of hard) console.log(line);

  if (exception && !exceptionFresh) {
    console.log("  ⚠ исключение устарело: подпись картинки изменилась");
  }
}

console.log(
  `\ncheck:art: ошибок ${errors.length}, предупреждений ${warnings.length}`,
);

if (errors.length > 0 || (strict && warnings.length > 0)) process.exit(1);
