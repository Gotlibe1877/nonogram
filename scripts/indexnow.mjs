#!/usr/bin/env node
// Отправляет адреса сайта в IndexNow (Яндекс, Bing, Seznam, Naver).
// Использование:
//   node scripts/indexnow.mjs              — все URL из out/sitemap.xml
//   node scripts/indexnow.mjs <url> [...]  — только указанные адреса
//   node scripts/indexnow.mjs --dry        — показать запрос, ничего не отправлять
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const HOST = process.env.INDEXNOW_HOST ?? "nonogramka.ru";
export const KEY = process.env.INDEXNOW_KEY ?? "bc5b9ab67d462efa0e5e3e00bcdeec51";
export const ENDPOINT = "https://api.indexnow.org/indexnow";

/** Достаёт адреса нужного хоста из sitemap.xml. */
export function collectUrls(sitemap, host = HOST) {
  const urls = [];
  const matches = sitemap.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g);

  for (const match of matches) {
    const url = match[1];
    try {
      if (new URL(url).host === host) urls.push(url);
    } catch {
      /* пропускаем битые адреса */
    }
  }

  return [...new Set(urls)];
}

export function buildPayload(urls, { host = HOST, key = KEY } = {}) {
  return {
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls,
  };
}

export async function submit(urls, options = {}) {
  const payload = buildPayload(urls, options);
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });

  return { status: response.status, payload };
}

async function main() {
  const args = process.argv.slice(2);
  const dry = args.includes("--dry");
  const explicit = args.filter((arg) => !arg.startsWith("--"));

  let urls = explicit;

  if (urls.length === 0) {
    const sitemapPath = process.env.INDEXNOW_SITEMAP ?? join("out", "sitemap.xml");
    const sitemap = await readFile(sitemapPath, "utf8");
    urls = collectUrls(sitemap);
  }

  if (urls.length === 0) {
    console.error("Нет адресов для отправки: соберите сайт или передайте URL.");
    process.exit(1);
  }

  const payload = buildPayload(urls);

  if (dry) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const { status } = await submit(urls);
  console.log(`IndexNow: ${status}, адресов: ${urls.length}`);

  if (status < 200 || status >= 300) {
    process.exit(1);
  }
}

const isCli =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  main().catch((error) => {
    console.error("IndexNow не отправлен:", error.message);
    process.exit(1);
  });
}
