"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";
import { puzzles, puzzleSizes, type Difficulty, type Puzzle } from "@/lib/puzzles";

const diffKey: Record<Difficulty, "diff.easy" | "diff.medium" | "diff.hard"> = {
  easy: "diff.easy",
  medium: "diff.medium",
  hard: "diff.hard",
};

function ArtGrid({ puzzle }: { puzzle: Puzzle }) {
  return (
    <div
      className="grid"
      style={{ "--n": puzzle.size } as CSSProperties}
      aria-hidden="true"
    >
      {puzzle.solution.flatMap((row, y) =>
        row
          .split("")
          .map((cell, x) => (
            <i key={`${y}-${x}`} className={cell === "#" ? "on" : undefined} />
          )),
      )}
    </div>
  );
}

export function TrainingCatalog() {
  const { t, locale } = useI18n();
  const [filter, setFilter] = useState<number | "all">("all");
  const [solved, setSolved] = useState<string[]>([]);

  useEffect(() => {
    const ids = puzzles
      .filter((puzzle) => {
        try {
          const raw = localStorage.getItem(`nonogram:puzzle:${puzzle.id}`);
          if (!raw) return false;
          return (JSON.parse(raw) as { won?: unknown }).won === true;
        } catch {
          return false;
        }
      })
      .map((puzzle) => puzzle.id);
    setSolved(ids);
  }, []);

  const visible = puzzles.filter(
    (puzzle) => filter === "all" || puzzle.size === filter,
  );

  return (
    <div className="catalog">
      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("training.eyebrow")}</span>
          </p>
          <h2 className="section__title">{t("training.title")}</h2>
          <p className="section__lead">{t("training.lead")}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          作法
        </span>
      </div>

      <div className="filters" role="group" aria-label={t("filter.label") as string}>
        <button
          type="button"
          className={`tag${filter === "all" ? " is-active" : ""}`}
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
        >
          {t("filter.all")}
        </button>
        {puzzleSizes.map((size) => (
          <button
            key={size}
            type="button"
            className={`tag${filter === size ? " is-active" : ""}`}
            aria-pressed={filter === size}
            onClick={() => setFilter(size)}
          >
            {size} × {size}
          </button>
        ))}
      </div>

      <div className="cards">
        {visible.map((puzzle) => {
          const name = locale === "ru" ? puzzle.ru : puzzle.en;
          return (
            <a
              key={puzzle.id}
              className="card reveal is-in"
              href={withBase(`/puzzle/${puzzle.id}/`)}
              aria-label={`${name} — ${puzzle.size} × ${puzzle.size}`}
            >
              <div className="card__print">
                <span className="card__rank">
                  {puzzle.size} × {puzzle.size}
                </span>
                <ArtGrid puzzle={puzzle} />
                <span className="card__seal kanji" aria-hidden="true">
                  {puzzle.seal}
                </span>
                {solved.includes(puzzle.id) ? (
                  <span className="card__done">{t("puzzle.solved")}</span>
                ) : null}
              </div>
              <div className="card__body">
                <div>
                  <span className="card__name">
                    {name}
                    <span className="kanji">{puzzle.jp}</span>
                  </span>
                  <span className={`diff diff--${puzzle.diff}`}>
                    <i></i>
                    {t(diffKey[puzzle.diff])}
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
