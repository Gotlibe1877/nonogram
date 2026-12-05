"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { HintTimer } from "@/components/HintTimer";
import {
  clearEntry,
  nextCellValue,
  useBoardHistory,
  type BoardStroke,
  type Tool,
} from "@/lib/board";
import { isBoardFull, isLineDone, type Cell } from "@/lib/game";
import { HINT_LIMIT, type HintState } from "@/lib/hints";
import { useI18n } from "@/lib/i18n";
import { findMuralHintCell } from "@/lib/mural-hints";
import { isWholeCluesSolved, wholeClues, type Mural } from "@/lib/murals";
import type { MuralGiven } from "@/lib/mural-givens";


const MIN_CELL = 4;
const MAX_CELL = 24;

function clampCell(value: number) {
  return Math.min(MAX_CELL, Math.max(MIN_CELL, Math.round(value)));
}

export function CanvasFullBoard({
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
  const { historySize, pushHistory, undo } = useBoardHistory(onSet);
  const [focusCell, setFocusCell] = useState<number | null>(null);
  const [focused, setFocused] = useState(false);
  const [cellSize, setCellSize] = useState(() =>
    width > 150 || height > 150 ? 10 : 14,
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const stroke = useRef<BoardStroke | null>(null);

  const clues = useMemo(() => wholeClues(mural), [mural]);
  const givenMap = useMemo(
    () => new Map(givens.map((given) => [given.index, given.value])),
    [givens],
  );
  const solved = useMemo(
    () => isWholeCluesSolved(mural, cells, clues),
    [mural, cells, clues],
  );
  const full = isBoardFull(cells);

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
    () => cells.some((cell, index) => cell !== 0 && !givenMap.has(index)),
    [cells, givenMap],
  );

  const clueFont = Math.max(7, Math.min(11, cellSize - 2));
  const maxRowClues = Math.max(...clues.rows.map((row) => row.length));
  const maxColClues = Math.max(...clues.cols.map((col) => col.length));
  const clueWidth = maxRowClues * (clueFont + 1) + 10;
  const clueHeight = maxColClues * (clueFont + 1) + 8;
  const boardWidth = clueWidth + width * cellSize;
  const boardHeight = clueHeight + height * cellSize;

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      setCellSize((value) => clampCell(value + (event.deltaY < 0 ? 1 : -1)));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * cellSize * dpr;
    canvas.height = height * cellSize * dpr;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width * cellSize, height * cellSize);

    for (let row = 0; row < height; row += 1) {
      for (let col = 0; col < width; col += 1) {
        const index = row * width + col;
        const given = givenMap.get(index);
        const value = given ?? cells[index];
        const x = col * cellSize;
        const y = row * cellSize;

        if (value === 1) {
          context.fillStyle = "#1b1916";
          context.fillRect(x, y, cellSize, cellSize);
        } else if (value === 2) {
          context.strokeStyle = "rgba(27,25,22,.55)";
          context.lineWidth = Math.max(1, cellSize * 0.12);
          context.beginPath();
          context.moveTo(x + cellSize * 0.22, y + cellSize * 0.22);
          context.lineTo(x + cellSize * 0.78, y + cellSize * 0.78);
          context.moveTo(x + cellSize * 0.78, y + cellSize * 0.22);
          context.lineTo(x + cellSize * 0.22, y + cellSize * 0.78);
          context.stroke();
        }

        if (given !== undefined) {
          context.strokeStyle = "#a8833a";
          context.lineWidth = 2;
          context.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
        }

      }
    }

    context.strokeStyle = "rgba(27,25,22,.14)";
    context.lineWidth = 1;
    for (let col = 0; col <= width; col += 1) {
      const x = col * cellSize + 0.5;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height * cellSize);
      context.stroke();
    }
    for (let row = 0; row <= height; row += 1) {
      const y = row * cellSize + 0.5;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width * cellSize, y);
      context.stroke();
    }

    context.strokeStyle = "rgba(27,25,22,.38)";
    for (let col = 0; col <= width; col += 5) {
      const x = col * cellSize + 0.5;
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, height * cellSize);
      context.stroke();
    }
    for (let row = 0; row <= height; row += 5) {
      const y = row * cellSize + 0.5;
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(width * cellSize, y);
      context.stroke();
    }
      if (focused && focusCell !== null) {
        const col = focusCell % width;
        const row = Math.floor(focusCell / width);
        context.strokeStyle = "#a8833a";
        context.lineWidth = Math.max(2, cellSize * 0.12);
        context.strokeRect(
          col * cellSize + 1,
          row * cellSize + 1,
          cellSize - 2,
          cellSize - 2,
        );
      }
  }, [cells, givenMap, width, height, cellSize, focusCell, focused]);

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

  const applyValue = (index: number, value: Cell) => {
    if (solved || givenMap.has(index) || cells[index] === value) return;
    pushHistory([{ index, prev: cells[index] }]);
    onSet(index, value);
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

  const indexFromPoint = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor((clientX - rect.left) / cellSize);
    const row = Math.floor((clientY - rect.top) / cellSize);
    if (col < 0 || row < 0 || col >= width || row >= height) return null;
    return row * width + col;
  };

  const startStroke = (index: number, button: number) => {
    if (solved || givenMap.has(index)) return;
    const value = nextCellValue(cells[index], tool, button);
    stroke.current = { value, touched: new Set(), entry: [] };
    apply(index);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (solved) return;
    if (event.button !== 0 && event.button !== 2) return;
    const index = indexFromPoint(event.clientX, event.clientY);
    if (index === null) return;
    event.preventDefault();
    canvasRef.current?.focus();
    setFocusCell(index);
    startStroke(index, event.button);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!stroke.current) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      endStroke();
      return;
    }
    const index = indexFromPoint(event.clientX, event.clientY);
    if (index !== null) apply(index);
  };

  const clear = () => {
    const entry = clearEntry(
      cells,
      Array.from({ length: cells.length }, (_, index) => index),
      new Set(givenMap.keys()),
    );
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

  const fit = () => {
    const element = scrollRef.current;
    if (!element) return;
    const next = (element.clientWidth - clueWidth - 12) / width;
    setCellSize(clampCell(next));
  };

  const ensureFocusVisible = (index: number) => {
    const element = scrollRef.current;
    if (!element) return;
    const pad = cellSize * 2;
    const x = clueWidth + (index % width) * cellSize;
    const y = clueHeight + Math.floor(index / width) * cellSize;

    if (x < element.scrollLeft + pad) element.scrollLeft = Math.max(0, x - pad);
    else if (x + cellSize > element.scrollLeft + element.clientWidth - pad) {
      element.scrollLeft = x + cellSize - element.clientWidth + pad;
    }

    if (y < element.scrollTop + pad) element.scrollTop = Math.max(0, y - pad);
    else if (y + cellSize > element.scrollTop + element.clientHeight - pad) {
      element.scrollTop = y + cellSize - element.clientHeight + pad;
    }
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLCanvasElement>) => {
    const current = focusCell ?? 0;
    let row = Math.floor(current / width);
    let col = current % width;

    switch (event.key) {
      case "ArrowLeft":
        col = Math.max(0, col - 1);
        break;
      case "ArrowRight":
        col = Math.min(width - 1, col + 1);
        break;
      case "ArrowUp":
        row = Math.max(0, row - 1);
        break;
      case "ArrowDown":
        row = Math.min(height - 1, row + 1);
        break;
      case "Home":
        col = 0;
        break;
      case "End":
        col = width - 1;
        break;
      case " ":
      case "Enter":
        event.preventDefault();
        if (!solved) {
          applyValue(current, nextCellValue(cells[current], tool));
        }
        return;
      case "x":
      case "X":
        event.preventDefault();
        if (!solved) {
          applyValue(current, cells[current] === 2 ? 0 : 2);
        }
        return;
      case "Backspace":
      case "Delete":
        event.preventDefault();
        if (!solved) applyValue(current, 0);
        return;
      default:
        return;
    }

    event.preventDefault();
    const next = row * width + col;
    setFocusCell(next);
    ensureFocusVisible(next);
  };

  const focusLabel =
    focusCell === null
      ? ""
      : `${t("puzzle.row")} ${Math.floor(focusCell / width) + 1}, ${t("puzzle.col")} ${(focusCell % width) + 1}: ${
          cells[focusCell] === 1
            ? t("puzzle.cell.filled")
            : cells[focusCell] === 2
              ? t("puzzle.cell.cross")
              : t("puzzle.cell.empty")
        }`;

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
              onClick={() => setCellSize((value) => clampCell(value - 2))}
              aria-label={t("mural.zoomOut") as string}
            >
              −
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={() => setCellSize((value) => clampCell(value + 2))}
              aria-label={t("mural.zoomIn") as string}
            >
              +
            </button>
            <button type="button" className="tool-btn" onClick={fit}>
              {t("mural.fit")}
            </button>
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

        <p className="full-canvas-hint" id="full-canvas-hint">
          {t("mural.canvasHint")}
        </p>
        <div className="sr-only" aria-live="polite">
          {focusLabel}
        </div>

        <div className="full-board full-board--canvas" ref={scrollRef}>
          <div
            className="canvas-board"
            style={
              {
                width: boardWidth,
                height: boardHeight,
              } as CSSProperties
            }
          >
            {clues.rows.map((clue, row) => (
              <div
                key={`row-${row}`}
                className={`board__clue board__clue--row canvas-clue canvas-clue--row${doneRows[row] ? " is-done" : ""}`}
                aria-hidden="true"
                style={{
                  top: clueHeight + row * cellSize,
                  width: clueWidth,
                  height: cellSize,
                  fontSize: clueFont,
                }}
              >
                {clue.map((value, index) => (
                  <span key={index}>{value}</span>
                ))}
              </div>
            ))}

            {clues.cols.map((clue, col) => (
              <div
                key={`col-${col}`}
                className={`board__clue board__clue--col canvas-clue canvas-clue--col${doneCols[col] ? " is-done" : ""}`}
                aria-hidden="true"
                style={{
                  left: clueWidth + col * cellSize,
                  width: cellSize,
                  height: clueHeight,
                  fontSize: clueFont,
                }}
              >
                {clue.map((value, index) => (
                  <span key={index}>{value}</span>
                ))}
              </div>
            ))}

            <canvas
              ref={canvasRef}
              className="full-canvas"
              style={{
                left: clueWidth,
                top: clueHeight,
                width: width * cellSize,
                height: height * cellSize,
              }}
              role="application"
              tabIndex={0}
              aria-label={`${t("mural.full")} — ${width} × ${height}`}
              aria-describedby="full-canvas-hint"
              onFocus={() => {
                setFocused(true);
                if (focusCell === null) setFocusCell(0);
              }}
              onBlur={() => setFocused(false)}
              onKeyDown={onKeyDown}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onContextMenu={(event) => event.preventDefault()}
            />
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
            <span>{t("mural.fullError")}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
