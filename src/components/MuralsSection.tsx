"use client";

import { useEffect, useState } from "react";
import { withBase } from "@/lib/basePath";
import { MuralPreview } from "@/components/MuralPreview";
import { MuralRating } from "@/components/MuralRating";
import { useI18n } from "@/lib/i18n";
import type { Cell } from "@/lib/game";
import { parseMuralProgress } from "@/lib/mural-progress";
import {
  buildSectors,
  inkProgress,
  isMuralSolved,
  murals,
  sectorTotals,
} from "@/lib/murals";

type MuralProgress = {
  solved: number;
  total: number;
  percent: number;
  assembled: boolean;
  cells: Cell[];
};

export function MuralsSection() {
  const { t, locale } = useI18n();
  const [progress, setProgress] = useState<Record<string, MuralProgress>>({});

  useEffect(() => {
    const next: Record<string, MuralProgress> = {};

    for (const mural of murals) {
      let cells = Array<Cell>(mural.width * mural.height).fill(0);
      try {
        const raw = localStorage.getItem(`nonogram:mural:${mural.id}`);
        if (raw) {
          const parsed = parseMuralProgress(mural, JSON.parse(raw));
          if (parsed.cells) cells = parsed.cells;
        }
      } catch {
        /* localStorage может быть недоступен */
      }

      const size = mural.sectorSizes.includes(10) ? 10 : mural.sectorSizes[0];
      const sectors = buildSectors(mural, size, cells);
      const ink = inkProgress(mural, cells);
      const assembled = isMuralSolved(mural, cells);

      next[mural.id] = {
        ...sectorTotals(mural, sectors),
        percent: assembled
          ? 100
          : ink.total === 0
            ? 0
            : Number(((ink.done / ink.total) * 100).toFixed(1)),
        assembled,
        cells,
      };
    }

    setProgress(next);
  }, []);

  return (
    <section className="section wrap" id="puzzles">
      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("collection.eyebrow")}</span>
          </p>
          <h2 className="section__title">{t("collection.title")}</h2>
          <p className="section__lead">{t("collection.lead")}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          絵巻
        </span>
      </div>

      <div className="mural-grid">
        {murals.map((mural) => {
          const name = locale === "ru" ? mural.ru : mural.en;
          const item = progress[mural.id];
          const size = mural.sectorSizes.includes(10) ? 10 : mural.sectorSizes[0];
          const empty = Array<Cell>(mural.width * mural.height).fill(0);
          const fallbackTotal = sectorTotals(
            mural,
            buildSectors(mural, size, empty),
          ).total;
          const solved = item?.solved ?? 0;
          const total = item?.total ?? fallbackTotal;
          const percent = item?.percent ?? 0;
          const assembled = item?.assembled ?? false;
          const title = assembled ? name : mural.jp;

          return (
            <article key={mural.id} className="mural-card">
              <a
                className="mural-card__main"
                href={withBase(`/mural/${mural.id}/`)}
                aria-label={`${title} — ${mural.width} × ${mural.height}, ${percent}%`}
              >
                <div className="mural-card__preview">
                  <MuralPreview mural={mural} cells={item?.cells ?? null} />
                </div>

                <div className="mural-card__body">
                  <span
                    className={`mural-card__title${assembled ? "" : " kanji"}`}
                  >
                    {title}
                    {assembled ? (
                      <span className="kanji" aria-hidden="true">
                        {mural.jp}
                      </span>
                    ) : null}
                  </span>
                  <span className="mural-card__meta">
                    {mural.width} × {mural.height} ·{" "}
                    {mural.sectorSizes.map((value) => `${value}×${value}`).join(" / ")}
                  </span>
                  <span className="mural-card__progress">
                    {t("mural.progress")} {percent}% · {solved} {t("mural.of")}{" "}
                    {total}
                  </span>
                </div>

                <span className="mural-card__cta">
                  {t("mural.catalog.cta")} →
                </span>
              </a>

              <div className="mural-card__rating">
                <MuralRating muralId={mural.id} />
              </div>
            </article>
          );
        })}

        <div className="mural-soon" role="note">
          <span className="mural-soon__seal kanji" aria-hidden="true">
            空
          </span>
          <div>
            <strong>{t("collection.soon")}</strong>
            <span>{t("collection.soonText")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
