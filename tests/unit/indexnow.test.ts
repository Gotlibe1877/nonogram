import { describe, expect, it } from "vitest";
import {
  buildPayload,
  collectUrls,
  HOST,
  KEY,
} from "../../scripts/indexnow.mjs";

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset>
  <url><loc>https://nonogramka.ru/</loc></url>
  <url><loc>https://nonogramka.ru/yaponskie-krossvordy/</loc></url>
  <url><loc>https://gotlibe1877.github.io/nonogram/</loc></url>
  <url><loc>https://nonogramka.ru/</loc></url>
  <url><loc>не-url</loc></url>
</urlset>`;

describe("IndexNow", () => {
  it("оставляет только адреса своего домена и убирает дубли", () => {
    expect(collectUrls(sitemap)).toEqual([
      "https://nonogramka.ru/",
      "https://nonogramka.ru/yaponskie-krossvordy/",
    ]);
  });

  it("поддерживает другой хост", () => {
    expect(collectUrls(sitemap, "gotlibe1877.github.io")).toEqual([
      "https://gotlibe1877.github.io/nonogram/",
    ]);
  });

  it("собирает корректный запрос с ключом", () => {
    const payload = buildPayload(["https://nonogramka.ru/"]);
    expect(payload.host).toBe(HOST);
    expect(payload.key).toBe(KEY);
    expect(payload.keyLocation).toBe(`https://${HOST}/${KEY}.txt`);
    expect(payload.urlList).toEqual(["https://nonogramka.ru/"]);
  });
});
