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
import { HintTimer } from "@/components/HintTimer";
import { isLineDone, wrongCells, type Cell } from "@/lib/game";
import { HINT_LIMIT, type HintState } from "@/lib/hints";
import { useI18n } from "@/lib/i18n";
import { findMuralHintCell } from "@/lib/mural-hints";
import { isMuralSolved, type Mural } from "@/lib/murals";
import type { MuralGiven } from "@/lib/mural-givens";
import { cluesFromRows } from "@/lib/solver";

type Tool = "fill" | "cross" | "erase";

export function FullBoard({
  mural,
  cells,
  givens,
  hints,
  onSet,
  onUseHint,
  onClose,
  onView,
}: {
  mural: Mural;
  cells: Cell[];
  givens: MuralGiven[];
  hints: HintState;
  onSet: (index: number, value: Cell) => void;
  onUseHint: () => void;
  onClose: () => void;
  onView: () => void;
}) {
  const { t } = useI18n();
  const width = mural.width;
  const height = mural.height;

  const [tool, setTool] = useState<Tool>("fill");
  const [showMistakes, setShowMistakes] = useState(false);
  const [historySize, setHistorySize] = useState(0);

  const history = useRef<Array<Array<{ index: number; prev: Cell }>>>([]);
  const stroke = useRef<{
    value: Cell;
    touched: Set<number>;
    entry: Array<{ index: number; prev: Cell }>;
  } | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const clues = useMemo(() => cluesFromRows(mural.solution), [mural]);
  const givenMap = useMemo(
    () => new Map(givens.map((given) => [given.index, given.value])),
    [givens],
  );

  const solved = isMuralSolved(mural, cells);
  const full = cells.every((cell) => cell !== 0);
  const mistakes = useMemo(
    () => (showMistakes ? wrongCells(cells, mural.solution) : []),
    [showMistakes, cells, mural.solution],
  );

  const doneRows = useMemo(
    () =>
      clues.rows.map((clue, row) =>
        isLineDone(
          Array.from(
            { length: width },
            (_, col) => cells[row * width + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.rows, cells, width],
  );

  const doneCols = useMemo(
    () =>
      clues.cols.map((clue, col) =>
        isLineDone(
          Array.from(
            { length: height },
            (_, row) => cells[row * width + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.cols, cells, width, height],
  );

  const hintIndex = useMemo(
    () => findMuralHintCell(mural, cells),
    [mural, cells],
  );

  const hasMarks = useMemo(
    () =>
      cells.some((cell, index) => cell !== 0 && !givenMap.has(index)),
    [cells, givenMap],
  );


  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const pushHistory = useCallback(
    (entry: Array<{ index: number; prev: Cell }>) => {
      if (entry.length === 0) return;
      history.current.push(entry);
      setHistorySize(history.current.length);
    },
    [],
  );

  const apply = (index: number) => {
    const current = stroke.current;
    if (!current || givenMap.has(index)) return;
    if (cells[index] === current.value) return;

    if (!current.touched.has(index)) {
      current.touched.add(index);
      current.entry.push({ index, prev: cells[index] });
    }
    onSet(index, current.value);
  };

  const endStroke = () => {
    const current = stroke.current;
    if (!current) return;
    pushHistory(current.entry);
    stroke.current = null;
  };

  useEffect(() => {
    window.addEventListener("pointerup", endStroke);
    window.addEventListener("pointercancel", endStroke);
    return () => {
      window.removeEventListener("pointerup", endStroke);
      window.removeEventListener("pointercancel", endStroke);
    };
  });

  const startStroke = (index: number, button: number) => {
    if (solved || givenMap.has(index)) return;

    const active: Tool = button === 2 ? "cross" : tool;
    const current = cells[index];
    const value: Cell =
      active === "erase"
        ? 0
        : active === "cross"
          ? current === 2
            ? 0
            : 2
          : current === 1
            ? 0
            : 1;

    stroke.current = { value, touched: new Set(), entry: [] };
    apply(index);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (solved) return;
    if (event.button !== 0 && event.button !== 2) return;

    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-full-cell]",
    );
    if (!target) return;

    event.preventDefault();
    startStroke(Number(target.dataset.fullCell), event.button);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!stroke.current) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      endStroke();
      return;
    }
    const element = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-full-cell]");
    if (element) apply(Number(element.dataset.fullCell));
  };

  const applyValue = (index: number, value: Cell) => {
    if (solved || givenMap.has(index)) return;
    if (cells[index] === value) return;
    pushHistory([{ index, prev: cells[index] }]);
    onSet(index, value);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (solved) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-full-cell]",
    );
    if (!target) return;
    const index = Number(target.dataset.fullCell);

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const current = cells[index];
      applyValue(
        index,
        tool === "erase"
          ? 0
          : tool === "cross"
            ? current === 2
              ? 0
              : 2
            : current === 1
              ? 0
              : 1,
      );
    } else if (event.key === "x" || event.key === "X") {
      event.preventDefault();
      applyValue(index, cells[index] === 2 ? 0 : 2);
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      applyValue(index, 0);
    }
  };

  const undo = () => {
    const entry = history.current.pop();
    if (!entry) return;
    entry.forEach((item) => onSet(item.index, item.prev));
    setHistorySize(history.current.length);
  };

  const clear = () => {
    const entry = cells
      .map((prev, index) => ({ index, prev }))
      .filter((item) => item.prev !== 0 && !givenMap.has(item.index))
      .map(({ index, prev }) => ({ index, prev }));

    if (entry.length === 0) return;
    pushHistory(entry);
    entry.forEach((item) => onSet(item.index, 0));
  };

  const hint = () => {
    if (solved || hints.available <= 0) return;
    if (hintIndex === null || givenMap.has(hintIndex)) return;

    pushHistory([{ index: hintIndex, prev: cells[hintIndex] }]);
    onSet(hintIndex, 1);
    onUseHint();
  };

  const maxRowClues = Math.max(...clues.rows.map((row) => row.length));
  const maxColClues = Math.max(...clues.cols.map((col) => col.length));
  const clueWidth = Math.max(44, maxRowClues * 10 + 8);
  const clueHeight = Math.max(44, maxColClues * 12 + 6);
  const cell = `clamp(8px, min(calc((100vw - ${clueWidth + 72}px) / ${width}), calc((100vh - ${clueHeight + 230}px) / ${height})), 17px)`;

  const boardStyle = {
    gridTemplateColumns: `${clueWidth}px repeat(${width}, ${cell})`,
    gridTemplateRows: `${clueHeight}px repeat(${height}, ${cell})`,
    "--cell": cell,
    "--clue-line": "12px",
  } as CSSProperties;

  return (
    <div
      className="full-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="full-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="full-card">
        <header className="full-card__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" aria-hidden="true"></span>
              {t("mural.eyebrow")} · {width} × {height}
            </p>
            <h2 id="full-title">{t("mural.full")}</h2>
            <p className="mural__lead">{t("mural.fullLead")}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="win__close"
            aria-label={t("mural.close") as string}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="sector-tools full-tools">
          <div
            className="segmented"
            role="group"
            aria-label={t("puzzle.tools") as string}
          >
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
                disabled={solved}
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
              disabled={solved || historySize === 0}
            >
              {t("puzzle.undo")}
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={clear}
              disabled={solved || !hasMarks}
            >
              {t("puzzle.clear")}
            </button>
            <button
              type="button"
              className="tool-btn tool-btn--hint"
              onClick={hint}
              disabled={
                solved ||
                hints.available <= 0 ||
                hintIndex === null ||
                givenMap.has(hintIndex ?? -1)
              }
            >
              {t("puzzle.hint")} · {hints.available}/{HINT_LIMIT}
            </button>
          </div>
        </div>

        {hints.available < HINT_LIMIT ? (
          <p className="full-hint">
            +1 {t("puzzle.hintIn")} <HintTimer nextAt={hints.nextAt} />
          </p>
        ) : null}

        <div className="full-board">
          <div
            className="board"
            style={boardStyle}
            role="group"
            aria-label={t("mural.full") as string}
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
                {clue.map((value, index) => (
                  <span key={index}>{value}</span>
                ))}
              </div>
            ))}

            {clues.rows.map((clue, row) => (
              <div
                className="board__row"
                key={`row-${row}`}
                style={{ display: "contents" }}
              >
                <div
                  className={`board__clue board__clue--row${doneRows[row] ? " is-done" : ""}`}
                  aria-hidden="true"
                >
                  {clue.map((value, index) => (
                    <span key={index}>{value}</span>
                  ))}
                </div>

                {Array.from({ length: width }, (_, col) => {
                  const index = row * width + col;
                  const given = givenMap.get(index);
                  const value = given ?? cells[index];
                  const classes = ["board__cell"];

                  if (value === 1) classes.push("is-on");
                  if (value === 2) classes.push("is-cross");
                  if (given !== undefined) classes.push("is-given");
                  if (showMistakes && mistakes.includes(index)) {
                    classes.push("is-wrong");
                  }
                  if (col === 0) classes.push("is-first-col");
                  if (row === 0) classes.push("is-first-row");
                  if ((col + 1) % 5 === 0 && col < width - 1) {
                    classes.push("is-sep-col");
                  }
                  if ((row + 1) % 5 === 0 && row < height - 1) {
                    classes.push("is-sep-row");
                  }

                  const stateLabel =
                    value === 1
                      ? t("puzzle.cell.filled")
                      : value === 2
                        ? t("puzzle.cell.cross")
                        : t("puzzle.cell.empty");

                  return (
                    <button
                      key={index}
                      type="button"
                      data-full-cell={index}
                      className={classes.join(" ")}
                      aria-label={`${t("puzzle.row")} ${row + 1}, ${t("puzzle.col")} ${col + 1}: ${stateLabel}`}
                      disabled={solved || given !== undefined}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {solved ? (
          <div className="sector-done full-done">
            <span className="sector-done__check" aria-hidden="true">
              ✓
            </span>
            <strong>{t("mural.done")}</strong>
            <div className="full-done__actions">
              <button type="button" className="btn btn--shu" onClick={onView}>
                {t("mural.view")}
              </button>
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                {t("mural.toMap")}
              </button>
            </div>
          </div>
        ) : null}

        {!solved && full ? (
          <div className="puzzle__error" role="status">
            <span>
              {showMistakes ? t("puzzle.error.hint") : t("mural.fullError")}
            </span>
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
      </div>
    </div>
  );
}
