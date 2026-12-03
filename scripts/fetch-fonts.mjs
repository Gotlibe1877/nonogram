import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const OUT_DIR = "public/fonts";
const CSS_OUT = "src/app/fonts.css";

const CYRILLIC_AND_LATIN = new Set(["cyrillic", "latin"]);

const JP_TEXT =
  "乃組絵解富士月桜鶴鳥居波鯉灯籠春の庭墨一二三ぐ余白もまた成る作法巻と紙縦横" +
  "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん" +
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン" +
  "山川海空花雪花風雨星光森竹梅松龍虎兎亀蝶魚石雲霧島湖池滝橋門寺社城刀弓矢兜鎧姫殿侍茶米酒塩菊藤椿藍茜紅白黒青赤金銀銅鉄木火土大小中上下左右前後東西南北日本語図形数字遊戯謎答誤開始終休間記録進捗保存削除設定言暗色筆硯印章判子";

async function fetchCss(url) {
  const response = await fetch(url, { headers: { "user-agent": UA } });
  if (!response.ok) {
    throw new Error(`CSS request failed: ${response.status} ${url}`);
  }
  return response.text();
}

function parseFaces(css) {
  const faces = [];
  const pattern = /(?:\/\*\s*([a-z-]+)\s*\*\/\s*)?@font-face\s*\{([^}]+)\}/g;
  let match;
  while ((match = pattern.exec(css)) !== null) {
    const subset = match[1] ?? "jp";
    const body = match[2];
    const weight = /font-weight:\s*([\d ]+)/.exec(body)?.[1]?.trim() ?? "400";
    const url = /src:\s*url\(([^)]+)\)/.exec(body)?.[1]?.replace(/['"]/g, "");
    const range = /unicode-range:\s*([^;]+);/.exec(body)?.[1]?.trim();
    if (url) faces.push({ subset, weight, url, range });
  }
  return faces;
}

async function download(url, file) {
  const response = await fetch(url, { headers: { "user-agent": UA } });
  if (!response.ok) {
    throw new Error(`Font request failed: ${response.status} ${url}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(file, buffer);
  return buffer.byteLength;
}

function faceRule({ family, weight, file, range }) {
  return [
    "@font-face {",
    `  font-family: "${family}";`,
    "  font-style: normal;",
    `  font-weight: ${weight};`,
    "  font-display: swap;",
    `  src: url("/fonts/${file}") format("woff2");`,
    range ? `  unicode-range: ${range};` : null,
    "}",
    "",
  ]
    .filter(Boolean)
    .join("\n");
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await mkdir("src/app", { recursive: true });

  const rules = [];
  let total = 0;

  const serifCss = await fetchCss(
    "https://fonts.googleapis.com/css2?family=Noto+Serif:wght@400;600&display=swap",
  );
  const serifFaces = parseFaces(serifCss).filter((face) =>
    CYRILLIC_AND_LATIN.has(face.subset),
  );

  for (const face of serifFaces) {
    const file = `noto-serif-${face.weight}-${face.subset}.woff2`;
    total += await download(face.url, join(OUT_DIR, file));
    rules.push(
      faceRule({
        family: "Noto Serif",
        weight: face.weight,
        file,
        range: face.range,
      }),
    );
  }

  const encoded = encodeURIComponent(JP_TEXT);
  const jpCss = await fetchCss(
    `https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@400..600&display=swap&text=${encoded}`,
  );
  const jpFace = parseFaces(jpCss)[0];

  if (!jpFace) throw new Error("JP font face not found");

  const jpFile = "noto-serif-jp.woff2";
  total += await download(jpFace.url, join(OUT_DIR, jpFile));
  rules.push(
    faceRule({
      family: "Noto Serif JP",
      weight: "400 600",
      file: jpFile,
      range: jpFace.range,
    }),
  );

  const banner = [
    "/* Сгенерировано scripts/fetch-fonts.mjs — не править вручную. */",
    "/* Noto Serif (латиница и кириллица) + Noto Serif JP (только нужные иероглифы). */",
    "",
  ].join("\n");

  await writeFile(CSS_OUT, banner + rules.join("\n"));
  console.log(`fonts: ${serifFaces.length + 1} files, ${(total / 1024).toFixed(1)} KB`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
