import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFIX,
  DEFAULT_TARGET,
  redirectHtml,
  stripBasePath,
} from "../../scripts/make-pages-redirect.mjs";

describe("stripBasePath", () => {
  it("корень зеркала превращается в корень домена", () => {
    expect(stripBasePath("/nonogram")).toBe("/");
    expect(stripBasePath("/nonogram/")).toBe("/");
  });

  it("вложенный путь теряет префикс", () => {
    expect(stripBasePath("/nonogram/privacy/")).toBe("/privacy/");
    expect(stripBasePath("/nonogram/mural/bouquet/")).toBe("/mural/bouquet/");
  });

  it("путь без префикса не меняется", () => {
    expect(stripBasePath("/privacy/")).toBe("/privacy/");
    expect(stripBasePath("/")).toBe("/");
  });

  it("пустой и относительный путь приводится к корню", () => {
    expect(stripBasePath("")).toBe("/");
    expect(stripBasePath("privacy/")).toBe("/privacy/");
  });

  it("похожий, но другой префикс не срезается", () => {
    expect(stripBasePath("/nonogramm/x/")).toBe("/nonogramm/x/");
  });

  it("без префикса путь остаётся как есть", () => {
    expect(stripBasePath("/privacy/", "")).toBe("/privacy/");
  });
});

describe("redirectHtml", () => {
  it("по умолчанию ведёт на основной домен и помечен noindex", () => {
    const html = redirectHtml();
    expect(html).toContain(`"${DEFAULT_TARGET}"`);
    expect(html).toContain(`"${DEFAULT_PREFIX}"`);
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).toContain(`<link rel="canonical" href="${DEFAULT_TARGET}/">`);
  });

  it("содержит запасной meta refresh для режима без JS", () => {
    const html = redirectHtml();
    expect(html).toContain(
      `<noscript><meta http-equiv="refresh" content="0; url=${DEFAULT_TARGET}/"></noscript>`,
    );
  });

  it("сохраняет query и hash при перенаправлении", () => {
    const html = redirectHtml();
    expect(html).toContain("window.location.search");
    expect(html).toContain("window.location.hash");
    expect(html).toContain("window.location.replace");
  });

  it("поддерживает свой домен и префикс", () => {
    const html = redirectHtml({ target: "https://example.com/", prefix: "/site" });
    expect(html).toContain('"https://example.com"');
    expect(html).toContain('"prefix":"/site"');
  });

  it("экранирует закрывающий тег в конфиге", () => {
    const html = redirectHtml({ target: "https://example.com/<script>" });
    expect(html).not.toContain("</script>\"");
  });
});
