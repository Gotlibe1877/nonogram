#!/usr/bin/env node
// Собирает страницу-редирект для зеркала на GitHub Pages.
// Использование: node scripts/make-pages-redirect.mjs out
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export const DEFAULT_TARGET = "https://nonogramka.ru";
export const DEFAULT_PREFIX = "/nonogram";

/** Убирает базовый путь GitHub Pages, сохраняя остаток адреса. */
export function stripBasePath(pathname, prefix = DEFAULT_PREFIX) {
  const clean = pathname && pathname.startsWith("/") ? pathname : `/${pathname ?? ""}`;
  if (!prefix) return clean;

  if (clean === prefix || clean === `${prefix}/`) return "/";
  if (clean.startsWith(`${prefix}/`)) return clean.slice(prefix.length);

  return clean;
}

/** HTML страницы-редиректа с сохранением пути, query и hash. */
export function redirectHtml({
  target = DEFAULT_TARGET,
  prefix = DEFAULT_PREFIX,
} = {}) {
  const base = target.replace(/\/+$/, "");
  const config = JSON.stringify({ target: base, prefix }).replace(/</g, "\\u003c");

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<link rel="canonical" href="${base}/">
<title>Нонограм переехал на nonogramka.ru</title>
<noscript><meta http-equiv="refresh" content="0; url=${base}/"></noscript>
<style>
  :root { color-scheme: light dark; }
  body {
    margin: 0;
    min-height: 100vh;
    display: grid;
    place-items: center;
    font-family: Georgia, "Times New Roman", serif;
    background: #f4efe6;
    color: #2b2620;
  }
  main { max-width: 32rem; padding: 2rem; text-align: center; line-height: 1.6; }
  h1 { font-size: 1.5rem; font-weight: 600; margin: 0 0 0.75rem; }
  a { color: #8a3b2e; }
  p { margin: 0.5rem 0; }
  .en { opacity: 0.7; font-size: 0.95rem; }
  @media (prefers-color-scheme: dark) {
    body { background: #1b1a1f; color: #ece7dd; }
    a { color: #e0a06e; }
  }
</style>
</head>
<body>
<main>
  <h1>Сайт переехал</h1>
  <p>Новый адрес — <a href="${base}/">nonogramka.ru</a>.</p>
  <p class="en">The site has moved to <a href="${base}/">nonogramka.ru</a>.</p>
</main>
<script>
(function () {
  var config = ${config};
  var path = window.location.pathname || "/";

  if (config.prefix) {
    if (path === config.prefix || path === config.prefix + "/") {
      path = "/";
    } else if (path.indexOf(config.prefix + "/") === 0) {
      path = path.slice(config.prefix.length);
    }
  }

  window.location.replace(config.target + path + window.location.search + window.location.hash);
})();
</script>
</body>
</html>
`;
}

/** Полностью заменяет каталог сборки страницей-редиректом. */
export async function writeRedirectSite(outDir, options = {}) {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const html = redirectHtml(options);
  await writeFile(join(outDir, "index.html"), html);
  await writeFile(join(outDir, "404.html"), html);
  await writeFile(join(outDir, ".nojekyll"), "");

  return { outDir, files: ["index.html", "404.html", ".nojekyll"] };
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  const outDir = process.argv[2] ?? "out";
  const result = await writeRedirectSite(outDir, {
    target: process.env.REDIRECT_TARGET || DEFAULT_TARGET,
    prefix: process.env.REDIRECT_PREFIX ?? DEFAULT_PREFIX,
  });
  console.log(`pages redirect: ${result.files.join(", ")} в ${result.outDir}`);
}
