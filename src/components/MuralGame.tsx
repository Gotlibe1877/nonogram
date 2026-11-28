"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { DocumentTitle } from "@/components/DocumentTitle";
import { withBase } from "@/lib/basePath";
import { MuralViewer } from "@/components/MuralViewer";
import { SectorBoard } from "@/components/SectorBoard";
import { useI18n } from "@/lib/i18n";
import type { Cell } from "@/lib/game";
import {
  buildSectors,
  globalIndex,
  inkProgress,
  isMuralSolved,
  sectorTotals,
  type Mural,
} from "@/lib/murals";
import { sectorGivens } from "@/lib/mural-givens";

const storageKey = (id: string) => `nonogram:mural:${id}`;

function MiniGrid({ crop }: { crop: string[] }) {
  return (
    <div
      className="grid"
      style={{ "--n": crop.length } as CSSProperties}
      aria-hidden="true"
    >
      {crop.flatMap((row, y) =>
        [...row].map((cell, x) => (
          <i key={`${y}-${x}`} className={cell === "#" ? "on" : undefined} />
        )),
      )}
    </div>
  );
}

export function MuralGame({ mural }: { mural: Mural }) {
  const { t, locale } = useI18n();
  const total = mural.size * mural.size;
  const defaultSize = mural.sectorSizes.includes(10)
    ? 10
    : mural.sectorSizes[0];

  const [cells, setCells] = useState<Cell[]>(() =>
    Array<Cell>(total).fill(0),
  );
  const [sectorSize, setSectorSize] = useState(defaultSize);
  const [active, setActive] = useState<{ row: number; col: number } | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const [viewerOpen, setViewerOpen] = useState(false);

  const cellsRef = useRef(cells);
  cellsRef.current = cells;

  const save = useCallback(
    (value: Cell[]) => {
      try {
        localStorage.setItem(
          storageKey(mural.id),
          JSON.stringify({ cells: value, updatedAt: new Date().toISOString() }),
        );
      } catch {
        /* localStorage может быть недоступен */
      }
    },
    [mural.id],
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey(mural.id));
      if (raw) {
        const data = JSON.parse(raw) as { cells?: unknown };
        const saved = data.cells;
        if (
          Array.isArray(saved) &&
          saved.length === total &&
          saved.every((cell) => cell === 0 || cell === 1 || cell === 2)
        ) {
          setCells(saved as Cell[]);
        }
      }
    } catch {
      /* localStorage может быть недоступен */
    }
    setLoaded(true);
  }, [mural.id, total]);

  useEffect(() => {
    if (!loaded) return;
    const timer = window.setTimeout(() => save(cells), 300);
    return () => window.clearTimeout(timer);
  }, [cells, loaded, save]);

  useEffect(() => {
    const onHide = () => save(cellsRef.current);
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [save]);

  const sectors = useMemo(
    () => buildSectors(mural, sectorSize, cells),
    [mural, sectorSize, cells],
  );

  const numbering = useMemo(() => {
    const map = new Map<string, number>();
    let value = 0;
    for (const sector of sectors.flat()) {
      if (sector.hasInk) {
        value += 1;
        map.set(`${sector.row}-${sector.col}`, value);
      }
    }
    return map;
  }, [sectors]);
  const cols = mural.size / sectorSize;
  const totals = useMemo(() => sectorTotals(mural, sectors), [mural, sectors]);
  const done = isMuralSolved(mural, cells);
  const name = locale === "ru" ? mural.ru : mural.en;
  const ink = useMemo(() => inkProgress(mural, cells), [mural, cells]);
  const percent = ink.total === 0 ? 0 : (ink.done / ink.total) * 100;
  const percentLabel =
    percent > 0 && percent < 10
      ? percent.toFixed(1)
      : String(Math.round(percent));

  const activeSector =
    active === null ? null : (sectors[active.row]?.[active.col] ?? null);

  useEffect(() => {
    if (!active && !viewerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active, viewerOpen]);

  const openSector = (row: number, col: number) => {
    const givens = sectorGivens(mural.id, sectorSize, row, col);

    if (givens.length > 0) {
      setCells((prev) => {
        const next = prev.slice();
        let changed = false;

        for (const given of givens) {
          const index = globalIndex(
            mural,
            sectorSize,
            row,
            col,
            Math.floor(given.index / sectorSize),
            given.index % sectorSize,
          );
          if (next[index] !== given.value) {
            next[index] = given.value;
            changed = true;
          }
        }

        return changed ? next : prev;
      });
    }

    setActive({ row, col });
  };

  const setCell = (index: number, value: Cell) => {
    setCells((prev) => {
      if (prev[index] === value) return prev;
      const next = prev.slice();
      next[index] = value;
      return next;
    });
  };

  return (
    <section className="mural wrap">
      <DocumentTitle
        ru={`${mural.ru} — большая картина ${mural.size}×${mural.size} | Нонограм`}
        en={`${mural.en} — large picture ${mural.size}×${mural.size} | Nonogram`}
      />
      <a className="puzzle__back" href={withBase("/#puzzles")}>
        <span aria-hidden="true">←</span> {t("mural.back")}
      </a>

      <header className="mural__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>
              {t("mural.eyebrow")} · {mural.size} × {mural.size}
            </span>
          </p>
          <h1 className="puzzle__title">
            {name}
            <span className="kanji" aria-hidden="true">
              {mural.jp}
            </span>
          </h1>
          <p className="mural__lead">{t("mural.lead")}</p>
        </div>

        <div className="mural__progress">
          <span>{t("mural.progress")}</span>
          <strong>
            {totals.solved} {t("mural.of")} {totals.total}
          </strong>
          <div
            className="mural__bar"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
          >
            <i style={{ width: `${percent}%` }} />
          </div>
          <span className="mural__percent">{percentLabel}%</span>
        </div>
      </header>

      <div className="mural__tools">
        <div className="segmented" role="group" aria-label={t("mural.mode") as string}>
          {mural.sectorSizes.map((size) => (
            <button
              key={size}
              type="button"
              className={sectorSize === size ? "is-active" : undefined}
              aria-pressed={sectorSize === size}
              onClick={() => {
                setActive(null);
                setSectorSize(size);
              }}
            >
              {size} × {size}
            </button>
          ))}
        </div>
        <span className="mural__count">
          {t("mural.sectors")}: {totals.total}
        </span>
      </div>

      <div
        className="mural__map"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {sectors.flat().map((sector) => {
          const key = `${sector.row}-${sector.col}`;
          const number = numbering.get(key) ?? 0;

          if (!sector.hasInk) {
            return (
              <div
                key={`${sector.row}-${sector.col}`}
                className="mural-tile is-empty"
                aria-hidden="true"
              />
            );
          }

          if (sector.solved) {
            return (
              <div
                key={key}
                data-mural-sector={key}
                className="mural-tile is-solved"
                aria-label={`${t("mural.sector")} ${number}: ${t("mural.solvedSector")}`}
              >
                <MiniGrid crop={sector.crop} />
                <span className="mural-tile__check" aria-hidden="true">
                  ✓
                </span>
              </div>
            );
          }

          const partial = Array.from({ length: sectorSize }, (_, row) =>
            Array.from({ length: sectorSize }, (_, col) => {
              const index =
                (sector.row * sectorSize + row) * mural.size +
                sector.col * sectorSize +
                col;
              return cells[index] === 1 ? "#" : ".";
            }).join(""),
          );
          const hasProgress = partial.some((line) => line.includes("#"));

          return (
            <button
              key={key}
              type="button"
              data-mural-sector={key}
              className="mural-tile"
              aria-label={`${t("mural.open")} ${number}`}
              onClick={() => openSector(sector.row, sector.col)}
            >
              {hasProgress ? <MiniGrid crop={partial} /> : null}
              <span className="mural-tile__num">{number}</span>
            </button>
          );
        })}
      </div>

      {done ? (
        <div className="mural__done" role="status">
          <span className="mural__done-seal kanji" aria-hidden="true">
            {mural.seal}
          </span>
          <div>
            <strong>{t("mural.done")}</strong>
            <span>{t("mural.done.text")}</span>
          </div>
          <button
            type="button"
            className="btn btn--shu"
            onClick={() => setViewerOpen(true)}
          >
            {t("mural.view")}
          </button>
        </div>
      ) : null}

      {viewerOpen && done ? (
        <MuralViewer
          mural={mural}
          cells={cells}
          onClose={() => setViewerOpen(false)}
        />
      ) : null}

      {activeSector && active ? (
        <SectorBoard
          mural={mural}
          sectorSize={sectorSize}
          sector={activeSector}
          number={numbering.get(`${active.row}-${active.col}`) ?? 0}
          cells={cells}
          onSet={setCell}
          onClose={() => {
            save(cellsRef.current);
            setActive(null);
          }}
        />
      ) : null}
    </section>
  );
}
