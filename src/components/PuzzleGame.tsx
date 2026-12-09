"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Crumbs } from "@/components/Crumbs";
import { DocumentTitle } from "@/components/DocumentTitle";
import { trackGoal } from "@/lib/analytics";
import {
  clearEntry,
  nextCellValue,
  useBoardHistory,
} from "@/lib/board";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";
import {
  formatTime,
  isBoardFull,
  isLineDone,
  isSolved,
  wrongCells,
  type Cell,
} from "@/lib/game";
import {
  HINT_LIMIT,
  consumeHint,
  initialHints,
  normalizeHints,
  type HintState,
} from "@/lib/hints";
import type { Puzzle } from "@/lib/puzzles";

type Tool = "fill" | "cross" | "erase";

const progressKey = (id: string) => `nonogram:puzzle:${id}`;
const bestKey = (id: string) => `nonogram:best:${id}`;
const hintsKey = (id: string) => `nonogram:hints:${id}`;

const emptyGrid = (total: number): Cell[] => Array<Cell>(total).fill(0);

export function PuzzleGame({ puzzle }: { puzzle: Puzzle }) {
  const { t, locale } = useI18n();
  const { size, clues } = puzzle;
  const total = size * size;

  const [grid, setGrid] = useState<Cell[]>(() => emptyGrid(total));
  const [tool, setTool] = useState<Tool>("fill");
  const [won, setWon] = useState(false);
  const [paused, setPaused] = useState(false);
  const [showWin, setShowWin] = useState(false);
  const [errorOpen, setErrorOpen] = useState(false);
  const [showMistakes, setShowMistakes] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [winTime, setWinTime] = useState(0);
  const [hintState, setHintState] = useState<HintState>(initialHints);
  const [now, setNow] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [newRecord, setNewRecord] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);

  const gridRef = useRef(grid);
  gridRef.current = grid;

  const hintRef = useRef(hintState);
  hintRef.current = hintState;

  const wasFull = useRef(false);

  const applySilent = useCallback((index: number, value: Cell) => {
    const prev = gridRef.current;
    if (prev[index] === value) return;
    const next = prev.slice();
    next[index] = value;
    gridRef.current = next;
    setGrid(next);
  }, []);
  const {
    historySize,
    pushHistory,
    undo: undoHistory,
    resetHistory,
  } = useBoardHistory(applySilent);

  const stroke = useRef<{
    value: Cell;
    touched: Set<number>;
    entry: Array<{ index: number; prev: Cell }>;
  } | null>(null);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const name = locale === "ru" ? puzzle.ru : puzzle.en;

  const text = useCallback((key: Parameters<typeof t>[0]) => t(key) as string, [t]);

  const saveHints = useCallback(
    (value: HintState) => {
      try {
        localStorage.setItem(hintsKey(puzzle.id), JSON.stringify(value));
      } catch {
        /* localStorage может быть недоступен */
      }
    },
    [puzzle.id],
  );

  /* ---------- загрузка прогресса ---------- */
  useEffect(() => {
    const stamp = Date.now();
    setNow(stamp);
    let legacyHints = 0;

    try {
      const raw = localStorage.getItem(progressKey(puzzle.id));
      if (raw) {
        const data = JSON.parse(raw) as {
          grid?: unknown;
          elapsed?: unknown;
          hints?: unknown;
          won?: unknown;
        };
        const saved = data.grid;
        if (
          Array.isArray(saved) &&
          saved.length === total &&
          saved.every((cell) => cell === 0 || cell === 1 || cell === 2)
        ) {
          setGrid(saved as Cell[]);
        }
        if (typeof data.elapsed === "number" && data.elapsed >= 0) {
          setElapsed(Math.floor(data.elapsed));
        }
        if (typeof data.hints === "number" && data.hints >= 0) {
          legacyHints = Math.floor(data.hints);
        }
        if (data.won === true) setWon(true);
      }

      const bestRaw = localStorage.getItem(bestKey(puzzle.id));
      const storedBest = Number(bestRaw);
      if (bestRaw && Number.isFinite(storedBest)) setBest(storedBest);

      const hintsRaw = localStorage.getItem(hintsKey(puzzle.id));
      let loadedHints: HintState;

      if (hintsRaw) {
        const data = JSON.parse(hintsRaw) as Partial<HintState>;
        loadedHints = normalizeHints(
          {
            available:
              typeof data.available === "number"
                ? data.available
                : HINT_LIMIT,
            nextAt: typeof data.nextAt === "number" ? data.nextAt : 0,
            used: typeof data.used === "number" ? data.used : 0,
          },
          stamp,
        );
      } else {
        const used = Math.min(HINT_LIMIT, legacyHints);
        loadedHints = normalizeHints(
          { available: HINT_LIMIT - used, nextAt: 0, used },
          stamp,
        );
      }

      setHintState(loadedHints);
      saveHints(loadedHints);
    } catch {
      /* localStorage может быть недоступен */
    }
    setLoaded(true);
  }, [puzzle.id, total, saveHints]);

  /* ---------- восстановление подсказок ---------- */
  useEffect(() => {
    const timer = window.setInterval(() => {
      const stamp = Date.now();
      setNow(stamp);
      setHintState((prev) => {
        const next = normalizeHints(prev, stamp);
        if (next.available !== prev.available || next.nextAt !== prev.nextAt) {
          saveHints(next);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [saveHints]);

  /* ---------- цель Метрики: победа ---------- */
  const winTracked = useRef<boolean | null>(null);
  useEffect(() => {
    if (!loaded) return;
    if (winTracked.current === null) {
      winTracked.current = won;
      return;
    }
    if (!winTracked.current && won) {
      trackGoal("puzzle_solved", {
        puzzle: puzzle.id,
        size: puzzle.size,
        seconds: elapsed,
      });
    }
    winTracked.current = won;
  }, [loaded, won, puzzle.id, puzzle.size, elapsed]);

  /* ---------- таймер ---------- */
  useEffect(() => {
    if (!loaded || won || paused) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [loaded, won, paused]);

  /* ---------- автосохранение ---------- */
  useEffect(() => {
    if (!loaded) return;
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem(
          progressKey(puzzle.id),
          JSON.stringify({ grid, elapsed, won }),
        );
      } catch {
        /* localStorage может быть недоступен */
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [grid, elapsed, won, loaded, puzzle.id]);

  /* ---------- победа ---------- */
  useEffect(() => {
    if (!loaded || won || !isSolved(grid, puzzle)) return;

    setWinTime(elapsed);

    let stored: number | null = null;
    try {
      const raw = localStorage.getItem(bestKey(puzzle.id));
      const value = Number(raw);
      if (raw && Number.isFinite(value)) stored = value;
    } catch {
      stored = null;
    }

    const record = stored === null || elapsed < stored;
    if (record) {
      try {
        localStorage.setItem(bestKey(puzzle.id), String(elapsed));
      } catch {
        /* localStorage может быть недоступен */
      }
      setBest(elapsed);
    } else {
      setBest(stored);
    }

    setNewRecord(record);
    setWon(true);
    setShowWin(true);
    setErrorOpen(false);
    setShowMistakes(false);
  }, [grid, loaded, won, elapsed, puzzle]);

  /* ---------- полная доска с ошибкой ---------- */
  useEffect(() => {
    if (!loaded) return;

    const full = isBoardFull(grid);

    if (full && !wasFull.current && !won && !isSolved(grid, puzzle)) {
      setErrorOpen(true);
    }

    wasFull.current = full;
  }, [grid, loaded, won, puzzle]);

  /* ---------- Escape закрывает окно победы ---------- */
  useEffect(() => {
    if (!showWin && !errorOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (errorOpen) setErrorOpen(false);
      else setShowWin(false);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showWin, errorOpen]);

  /* ---------- указатель ---------- */
  const endStroke = useCallback(() => {
    const current = stroke.current;
    if (!current) return;
    pushHistory(current.entry);
    stroke.current = null;
  }, [pushHistory]);

  useEffect(() => {
    window.addEventListener("pointerup", endStroke);
    window.addEventListener("pointercancel", endStroke);
    return () => {
      window.removeEventListener("pointerup", endStroke);
      window.removeEventListener("pointercancel", endStroke);
    };
  }, [endStroke]);

  const applyStroke = useCallback((index: number) => {
    const current = stroke.current;
    if (!current) return;

    const prev = gridRef.current;
    if (prev[index] === current.value) return;

    if (!current.touched.has(index)) {
      current.touched.add(index);
      current.entry.push({ index, prev: prev[index] });
    }

    const next = prev.slice();
    next[index] = current.value;
    gridRef.current = next;
    setGrid(next);
  }, []);

  const startStroke = useCallback(
    (index: number, button: number) => {
      if (won || paused) return;

      const value = nextCellValue(grid[index], tool, button);
      stroke.current = { value, touched: new Set(), entry: [] };
      applyStroke(index);
      setFocusIndex(index);
    },
    [applyStroke, grid, tool, won, paused],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.button !== 2) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
    if (!target) return;

    event.preventDefault();
    startStroke(Number(target.dataset.cell), event.button);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!stroke.current) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      endStroke();
      return;
    }
    const element = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-cell]");
    if (element) applyStroke(Number(element.dataset.cell));
  };

  /* ---------- действия ---------- */
  const setCell = useCallback(
    (index: number, value: Cell) => {
      const prev = gridRef.current;
      if (prev[index] === value) return;
      pushHistory([{ index, prev: prev[index] }]);
      applySilent(index, value);
    },
    [applySilent, pushHistory],
  );

  const toggleCell = useCallback(
    (index: number) => {
      if (won || paused) return;
      setCell(index, nextCellValue(grid[index], tool));
    },
    [grid, setCell, tool, won, paused],
  );

  const undo = () => {
    undoHistory();
    if (won) {
      setWon(false);
      setShowWin(false);
    }
  };

  const clear = () => {
    const entry = clearEntry(
      grid,
      Array.from({ length: total }, (_, index) => index),
      new Set(),
    );
    if (entry.length > 0) pushHistory(entry);
    const empty = emptyGrid(total);
    gridRef.current = empty;
    setGrid(empty);
    if (won) {
      setWon(false);
      setShowWin(false);
    }
  };

  const hint = () => {
    if (won || paused || hintState.available <= 0) return;
    const solution = puzzle.solution.join("");
    const index = solution
      .split("")
      .findIndex((cell, i) => cell === "#" && grid[i] !== 1);
    if (index < 0) return;

    if (gridRef.current[index] !== 1) setCell(index, 1);
    const stamp = Date.now();
    const current = normalizeHints(hintRef.current, stamp);
    if (current.available <= 0) return;

    const next = consumeHint(current, stamp);
    hintRef.current = next;
    setHintState(next);
    saveHints(next);
    setNow(stamp);
    setFocusIndex(index);
    cellRefs.current[index]?.focus();
  };

  const reset = () => {
    stroke.current = null;
    resetHistory();
    const empty = emptyGrid(total);
    gridRef.current = empty;
    setGrid(empty);
    setElapsed(0);
    setWinTime(0);
    setWon(false);
    setShowWin(false);
    setErrorOpen(false);
    setShowMistakes(false);
    wasFull.current = false;
    setNewRecord(false);
    setFocusIndex(0);
    try {
      localStorage.removeItem(progressKey(puzzle.id));
    } catch {
      /* localStorage может быть недоступен */
    }
  };

  /* ---------- клавиатура ---------- */
  const moveFocus = (index: number, deltaRow: number, deltaCol: number) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const nextRow = Math.min(size - 1, Math.max(0, row + deltaRow));
    const nextCol = Math.min(size - 1, Math.max(0, col + deltaCol));
    const next = nextRow * size + nextCol;
    setFocusIndex(next);
    cellRefs.current[next]?.focus();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (showWin || paused) return;

    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-cell]");
    const index = target ? Number(target.dataset.cell) : focusIndex;

    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveFocus(index, 0, 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveFocus(index, 0, -1);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveFocus(index, 1, 0);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocus(index, -1, 0);
        break;
      case " ":
      case "Enter":
        event.preventDefault();
        toggleCell(index);
        break;
      case "x":
      case "X":
      case "ч":
      case "Ч":
        event.preventDefault();
        if (!won) setCell(index, grid[index] === 2 ? 0 : 2);
        break;
      case "Backspace":
      case "Delete":
        event.preventDefault();
        if (!won) setCell(index, 0);
        break;
      default:
        break;
    }
  };

  /* ---------- геометрия доски ---------- */
  const maxRowClues = useMemo(
    () => Math.max(...clues.rows.map((row) => row.length)),
    [clues.rows],
  );
  const maxColClues = useMemo(
    () => Math.max(...clues.cols.map((col) => col.length)),
    [clues.cols],
  );

  const doneRows = useMemo(
    () =>
      clues.rows.map((clue, row) =>
        isLineDone(
          Array.from(
            { length: size },
            (_, col) => grid[row * size + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.rows, grid, size],
  );

  const doneCols = useMemo(
    () =>
      clues.cols.map((clue, col) =>
        isLineDone(
          Array.from(
            { length: size },
            (_, row) => grid[row * size + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.cols, grid, size],
  );

  const mistakes = useMemo(
    () => (showMistakes ? wrongCells(grid, puzzle.solution) : []),
    [grid, puzzle.solution, showMistakes],
  );
  const full = isBoardFull(grid);
  const solvedNow = isSolved(grid, puzzle);

  const clueWidth = maxRowClues * 18 + 10;
  const clueHeight = maxColClues * 15 + 8;
  const cell = `min(44px, calc((min(86vw, 640px) - ${clueWidth}px) / ${size}))`;

  const boardStyle = {
    gridTemplateColumns: `${clueWidth}px repeat(${size}, ${cell})`,
    gridTemplateRows: `${clueHeight}px repeat(${size}, ${cell})`,
    "--cell": cell,
    "--clue-line": "15px",
  } as CSSProperties;

  const cellCountLabel = `${puzzle.size} × ${puzzle.size}`;

  return (
    <section className="puzzle wrap">
      <DocumentTitle
        ru={`${puzzle.ru} — японский кроссворд ${puzzle.size}×${puzzle.size} онлайн | Нонограм`}
        en={`${puzzle.en} — Japanese crossword ${puzzle.size}×${puzzle.size} online | Nonogram`}
      />
      <Crumbs
        items={[
          { name: locale === "ru" ? "Главная" : "Home", path: "/" },
          {
            name: locale === "ru" ? "Японские кроссворды" : "Japanese crosswords",
            path: "/yaponskie-krossvordy/",
          },
          { name: locale === "ru" ? puzzle.ru : puzzle.en },
        ]}
      />
      <a className="puzzle__back" href={withBase("/#training")}>
        <span aria-hidden="true">←</span> {t("puzzle.back")}
      </a>

      <header className="puzzle__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>
              {t("puzzle.eyebrow")} · {cellCountLabel}
            </span>
          </p>
          <h1 className="puzzle__title">
            {name}
            <span className="kanji" aria-hidden="true">
              {puzzle.jp}
            </span>
          </h1>
          <div className="puzzle__meta">
            <span className={`diff diff--${puzzle.diff}`}>
              <i></i>
              {t(
                puzzle.diff === "easy"
                  ? "diff.easy"
                  : puzzle.diff === "medium"
                    ? "diff.medium"
                    : "diff.hard",
              )}
            </span>
            {won ? <span className="puzzle__badge">{t("puzzle.solved")}</span> : null}
          </div>
        </div>

        <dl className="puzzle__stats">
          <div>
            <dt>{t("puzzle.time")}</dt>
            <dd>{formatTime(elapsed)}</dd>
          </div>
          <div>
            <dt>{t("puzzle.best")}</dt>
            <dd>{best === null ? t("puzzle.best.none") : formatTime(best)}</dd>
          </div>
          <div>
            <dt>{t("puzzle.hints")}</dt>
            <dd>
              {hintState.available} / {HINT_LIMIT}
            </dd>
            {hintState.available < HINT_LIMIT ? (
              <span className="hint-timer">
                +1 {t("puzzle.hintIn")}{" "}
                {formatTime(
                  Math.max(0, Math.ceil((hintState.nextAt - now) / 1000)),
                )}
              </span>
            ) : null}
          </div>
        </dl>
      </header>

      <div className="puzzle__tools">
        <div className="segmented" role="group" aria-label={text("puzzle.tools")}>
          {(
            [
              ["fill", "puzzle.tool.fill"],
              ["cross", "puzzle.tool.cross"],
              ["erase", "puzzle.tool.erase"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={tool === value ? "is-active" : undefined}
              aria-pressed={tool === value}
              onClick={() => setTool(value)}
            >
              {t(label)}
            </button>
          ))}
        </div>

        <div className="puzzle__actions">
          <button
            type="button"
            className="tool-btn"
            onClick={undo}
            disabled={historySize === 0 || paused}
          >
            {t("puzzle.undo")}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={() => setPaused((value) => !value)}
            disabled={won}
          >
            {t("puzzle.pause")}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={hint}
            disabled={won || paused || hintState.available === 0}
            data-hint
          >
            {hintState.available === 0
              ? t("puzzle.hintEmpty")
              : t("puzzle.hint")}
          </button>
          <button
            type="button"
            className="tool-btn"
            onClick={clear}
            disabled={paused || grid.every((value) => value === 0)}
          >
            {t("puzzle.clear")}
          </button>
        </div>
      </div>

      <div className="puzzle__stage">
        <div className={`board-wrap${paused ? " is-paused" : ""}`}>
          <div
            className="board"
            style={boardStyle}
            role="group"
            aria-label={text("puzzle.board")}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={handleKeyDown}
          >
            <div className="board__corner" aria-hidden="true" />

            {clues.cols.map((clue, col) => (
              <div
                key={`col-${col}`}
                className={`board__clue board__clue--col${doneCols[col] ? " is-done" : ""}`}
                aria-hidden="true"
              >
                {clue.map((value, i) => (
                  <span key={i}>{value}</span>
                ))}
              </div>
            ))}

            {clues.rows.map((clue, row) => (
              <div className="board__row" key={`row-${row}`} style={{ display: "contents" }}>
                <div
                  className={`board__clue board__clue--row${doneRows[row] ? " is-done" : ""}`}
                  aria-hidden="true"
                >
                  {clue.map((value, i) => (
                    <span key={i}>{value}</span>
                  ))}
                </div>

                {Array.from({ length: size }, (_, col) => {
                  const index = row * size + col;
                  const value = grid[index];
                  const classes = ["board__cell"];
                  if (value === 1) classes.push("is-on");
                  if (value === 2) classes.push("is-cross");
                  if (showMistakes && mistakes.includes(index)) {
                    classes.push("is-wrong");
                  }
                  if (col === 0) classes.push("is-first-col");
                  if (row === 0) classes.push("is-first-row");
                  if ((col + 1) % 5 === 0 && col < size - 1) classes.push("is-sep-col");
                  if ((row + 1) % 5 === 0 && row < size - 1) classes.push("is-sep-row");

                  const stateLabel =
                    value === 1
                      ? text("puzzle.cell.filled")
                      : value === 2
                        ? text("puzzle.cell.cross")
                        : text("puzzle.cell.empty");

                  return (
                    <button
                      key={index}
                      ref={(element) => {
                        cellRefs.current[index] = element;
                      }}
                      type="button"
                      data-cell={index}
                      className={classes.join(" ")}
                      tabIndex={focusIndex === index ? 0 : -1}
                      aria-label={`${text("puzzle.row")} ${row + 1}, ${text("puzzle.col")} ${col + 1}: ${stateLabel}`}
                      onFocus={() => setFocusIndex(index)}
                    />
                  );
                })}
              </div>
            ))}
          </div>

          {paused ? (
            <div className="board-pause">
              <span className="board-pause__mark kanji" aria-hidden="true">
                休
              </span>
              <p>{t("puzzle.paused")}</p>
              <button
                type="button"
                className="btn btn--shu"
                onClick={() => setPaused(false)}
              >
                {t("puzzle.resume")}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {full && !won && !solvedNow ? (
        <div className="puzzle__error" role="status">
          <span>{showMistakes ? t("puzzle.error.hint") : t("puzzle.error.bar")}</span>
          {showMistakes ? null : (
            <button
              type="button"
              className="tool-btn"
              onClick={() => setShowMistakes(true)}
            >
              {t("puzzle.error.show")}
            </button>
          )}
        </div>
      ) : null}

      <p className="puzzle__tip">{t("puzzle.tip")}</p>

      {errorOpen ? (
        <div
          className="win"
          role="dialog"
          aria-modal="true"
          aria-labelledby="error-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setErrorOpen(false);
          }}
        >
          <div className="win__card">
            <button
              type="button"
              className="win__close"
              aria-label={text("puzzle.win.close")}
              onClick={() => setErrorOpen(false)}
            >
              ×
            </button>

            <span className="win__seal win__seal--error kanji" aria-hidden="true">
              誤
            </span>
            <p className="win__eyebrow">
              {t("puzzle.eyebrow")} · {cellCountLabel}
            </p>
            <h2 id="error-title">{t("puzzle.error.title")}</h2>
            <p className="win__text">{t("puzzle.error.text")}</p>

            <div className="win__actions">
              <button
                type="button"
                className="btn btn--shu"
                onClick={() => {
                  setErrorOpen(false);
                  setShowMistakes(true);
                }}
              >
                {t("puzzle.error.show")}
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => setErrorOpen(false)}
              >
                {t("puzzle.error.later")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showWin ? (
        <div
          className="win"
          role="dialog"
          aria-modal="true"
          aria-labelledby="win-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowWin(false);
          }}
        >
          <div className="win__card">
            <button
              type="button"
              className="win__close"
              aria-label={text("puzzle.win.close")}
              onClick={() => setShowWin(false)}
            >
              ×
            </button>

            <span className="win__seal kanji" aria-hidden="true">
              {puzzle.seal}
            </span>
            <p className="win__eyebrow">
              {t("puzzle.eyebrow")} · {cellCountLabel}
            </p>
            <h2 id="win-title">{t("puzzle.win.title")}</h2>
            <p className="win__text">{t("puzzle.win.text")}</p>

            <div className="win__time">
              <span>{t("puzzle.win.time")}</span>
              <strong>{formatTime(winTime)}</strong>
            </div>

            {newRecord ? <p className="win__record">{t("puzzle.win.record")}</p> : null}
            {hintState.used > 0 ? (
              <p className="win__hints">
                {t("puzzle.hints")}: {hintState.used}
              </p>
            ) : null}

            <div className="win__actions">
              <button type="button" className="btn btn--shu" onClick={reset}>
                {t("puzzle.win.again")}
              </button>
              <a className="btn btn--ghost" href={withBase("/#training")}>
                {t("puzzle.win.gallery")}
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
