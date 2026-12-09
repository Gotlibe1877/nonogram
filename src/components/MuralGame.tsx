"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { Crumbs } from "@/components/Crumbs";
import { DocumentTitle } from "@/components/DocumentTitle";
import { trackGoal } from "@/lib/analytics";
import { withBase } from "@/lib/basePath";
import { FullBoard } from "@/components/FullBoard";
import { CanvasFullBoard } from "@/components/CanvasFullBoard";
import { HintTimer } from "@/components/HintTimer";
import { MuralViewer } from "@/components/MuralViewer";
import { SectorBoard } from "@/components/SectorBoard";
import { useI18n } from "@/lib/i18n";
import type { Cell } from "@/lib/game";
import {
  consumeHint,
  initialHints,
  normalizeHints,
  HINT_LIMIT,
  type HintState,
} from "@/lib/hints";
import { readMuralHints, saveMuralHints } from "@/lib/mural-hints";
import {
  buildSectors,
  globalIndex,
  isMuralSolved,
  muralTitle,
  sectorTotals,
  type Mural,
} from "@/lib/murals";
import { gameSectorGivens, gameWholeGivens } from "@/lib/mural-givens";
import {
  muralProgressPayload,
  muralSnapshot,
  parseMuralProgress,
} from "@/lib/mural-progress";
import {
  canUseFullBoard,
  detectDeviceClass,
  type DeviceClass,
} from "@/lib/device";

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
  const total = mural.width * mural.height;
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
  const [fullOpen, setFullOpen] = useState(false);
  const [device, setDevice] = useState<{
    class: DeviceClass;
    width: number;
  } | null>(null);
  const [hintState, setHintState] = useState<HintState>(initialHints);
  const canFull = device
    ? canUseFullBoard(device.class, device.width)
    : false;

  const cellsRef = useRef(cells);
  cellsRef.current = cells;
  const hintRef = useRef(hintState);
  hintRef.current = hintState;

  const save = useCallback(
    (value: Cell[]) => {
      try {
        localStorage.setItem(
          storageKey(mural.id),
          JSON.stringify(muralProgressPayload(mural, value)),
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
        const parsed = parseMuralProgress(mural, JSON.parse(raw));
        if (parsed.cells) setCells(parsed.cells);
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
    const update = () =>
      setDevice({
        class: detectDeviceClass(),
        width: window.innerWidth,
      });
    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  useEffect(() => {
    if (!canFull && fullOpen) {
      setFullOpen(false);
      setSectorSize(defaultSize);
    }
  }, [canFull, fullOpen, defaultSize]);

  const saveHints = useCallback(
    (value: HintState) => {
      try {
        saveMuralHints(window.localStorage, mural.id, value);
      } catch {
        /* localStorage может быть недоступен */
      }
    },
    [mural.id],
  );

  useEffect(() => {
    const stamp = Date.now();

    let loadedHints: HintState;
    try {
      loadedHints = readMuralHints(window.localStorage, mural.id, stamp);
    } catch {
      loadedHints = normalizeHints(initialHints(), stamp);
    }

    setHintState(loadedHints);
    saveHints(loadedHints);
  }, [mural.id, saveHints]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const stamp = Date.now();
      const current = hintRef.current;
      const next = normalizeHints(current, stamp);
      if (
        next.available !== current.available ||
        next.nextAt !== current.nextAt
      ) {
        hintRef.current = next;
        setHintState(next);
        saveHints(next);
      }
    }, 1_000);

    return () => window.clearInterval(timer);
  }, [saveHints]);

  const useMuralHint = useCallback(() => {
    const stamp = Date.now();
    const current = normalizeHints(hintRef.current, stamp);
    if (current.available <= 0) return;

    const next = consumeHint(current, stamp);
    hintRef.current = next;
    setHintState(next);
    saveHints(next);
  }, [saveHints]);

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
  const cols = mural.width / sectorSize;
  const totals = useMemo(() => sectorTotals(mural, sectors), [mural, sectors]);
  const done = isMuralSolved(mural, cells);

  const doneTracked = useRef<boolean | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (doneTracked.current === null) {
      doneTracked.current = done;
      return;
    }
    if (!doneTracked.current && done) {
      trackGoal("mural_solved", {
        mural: mural.id,
        width: mural.width,
        height: mural.height,
      });
    }
    doneTracked.current = done;
  }, [loaded, done, mural.id, mural.width, mural.height]);
  const title = muralTitle(mural, done, locale);
  const percent = useMemo(
    () => muralSnapshot(mural, cells, sectors).percent,
    [mural, cells, sectors],
  );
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

  const openFull = () => {
    const givens = gameWholeGivens(mural.id);

    if (givens.length > 0) {
      setCells((prev) => {
        const next = prev.slice();
        let changed = false;

        for (const given of givens) {
          if (next[given.index] !== given.value) {
            next[given.index] = given.value;
            changed = true;
          }
        }

        return changed ? next : prev;
      });
    }

    setActive(null);
    setFullOpen(true);
  };

  const openSector = (row: number, col: number) => {
    const givens = gameSectorGivens(mural.id, sectorSize, row, col);
    setFullOpen(false);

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
        ru={`${title} — японский кроссворд ${mural.width}×${mural.height} онлайн | Нонограм`}
        en={`${title} — Japanese crossword ${mural.width}×${mural.height} online | Nonogram`}
      />
      <Crumbs
        items={[
          { name: locale === "ru" ? "Главная" : "Home", path: "/" },
          {
            name: locale === "ru" ? "Японские кроссворды" : "Japanese crosswords",
            path: "/yaponskie-krossvordy/",
          },
          { name: title },
        ]}
      />
      <a className="puzzle__back" href={withBase("/#puzzles")}>
        <span aria-hidden="true">←</span> {t("mural.back")}
      </a>

      <header className="mural__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>
              {t("mural.eyebrow")} · {mural.width} × {mural.height}
            </span>
          </p>
          <h1 className="puzzle__title">
            {title}
            {done ? (
              <span className="kanji" aria-hidden="true">
                {mural.jp}
              </span>
            ) : null}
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
              className={
                !fullOpen && sectorSize === size ? "is-active" : undefined
              }
              aria-pressed={!fullOpen && sectorSize === size}
              onClick={() => {
                setActive(null);
                setFullOpen(false);
                setSectorSize(size);
              }}
            >
              {size} × {size}
            </button>
          ))}
          {canFull ? (
            <button
              type="button"
              className={fullOpen ? "is-active" : undefined}
              aria-pressed={fullOpen}
              onClick={openFull}
            >
              {t("mural.full")}
            </button>
          ) : null}
        </div>
        <div className="mural__meta">
          <span className="mural__count">
            {t("mural.sectors")}: {totals.total}
          </span>
          <span className="mural__hints">
            {t("mural.hints")}: {hintState.available}/{HINT_LIMIT}
            {hintState.available < HINT_LIMIT ? (
              <>
                {" "}
                · +1 {t("puzzle.hintIn")} <HintTimer nextAt={hintState.nextAt} />
              </>
            ) : null}
          </span>
        </div>
      </div>

      {cols >= 16 ? (
        <p className="mural__map-hint">{t("mural.scrollHint")}</p>
      ) : null}

      <div className="mural__map-scroll">
        <div
          className={
            cols >= 32
              ? "mural__map mural__map--dense mural__map--very-dense"
              : cols >= 16
                ? "mural__map mural__map--dense"
                : "mural__map"
          }
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(var(--mural-tile-min, 0px), 1fr))`,
          }}
        >
        {sectors.flat().map((sector) => {
          const key = `${sector.row}-${sector.col}`;
          const number = numbering.get(key) ?? 0;

          if (!sector.hasInk) {
            return (
              <div
                key={`${sector.row}-${sector.col}`}
                className="mural-tile is-empty"
                role="img"
                aria-label={t("mural.emptySector") as string}
              >
                <span className="mural-tile__check" aria-hidden="true">
                  ✓
                </span>
              </div>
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
                (sector.row * sectorSize + row) * mural.width +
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
          hints={hintState}
          onSet={setCell}
          onUseHint={useMuralHint}
          onClose={() => {
            save(cellsRef.current);
            setActive(null);
          }}
        />
      ) : null}

      {fullOpen && canFull
        ? mural.width > 50 || mural.height > 50
          ? (
              <CanvasFullBoard
                mural={mural}
                cells={cells}
                givens={gameWholeGivens(mural.id)}
                hints={hintState}
                onSet={setCell}
                onUseHint={useMuralHint}
                onClose={() => {
                  save(cellsRef.current);
                  setFullOpen(false);
                }}
                onView={() => {
                  save(cellsRef.current);
                  setFullOpen(false);
                  setViewerOpen(true);
                }}
              />
            )
          : (
              <FullBoard
                mural={mural}
                cells={cells}
                givens={gameWholeGivens(mural.id)}
                hints={hintState}
                onSet={setCell}
                onUseHint={useMuralHint}
                onClose={() => {
                  save(cellsRef.current);
                  setFullOpen(false);
                }}
                onView={() => {
                  save(cellsRef.current);
                  setFullOpen(false);
                  setViewerOpen(true);
                }}
              />
            )
        : null}
    </section>
  );
}
