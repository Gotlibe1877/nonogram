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
import { useI18n } from "@/lib/i18n";
import { isLineDone, wrongCells, type Cell } from "@/lib/game";
import { HINT_LIMIT, type HintState } from "@/lib/hints";
import { findMuralHintCell } from "@/lib/mural-hints";
import {
  globalIndex,
  isSectorSolved,
  type Mural,
  type Sector,
} from "@/lib/murals";

type Tool = "fill" | "cross" | "erase";

export function SectorBoard({
  mural,
  sectorSize,
  sector,
  number,
  cells,
  hints,
  onSet,
  onUseHint,
  onClose,
}: {
  mural: Mural;
  sectorSize: number;
  sector: Sector;
  number: number;
  cells: Cell[];
  hints: HintState;
  onSet: (index: number, value: Cell) => void;
  onUseHint: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const { crop, clues } = sector;
  const total = sectorSize * sectorSize;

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

  const indices = useMemo(
    () =>
      Array.from({ length: total }, (_, local) =>
        globalIndex(
          mural,
          sectorSize,
          sector.row,
          sector.col,
          Math.floor(local / sectorSize),
          local % sectorSize,
        ),
      ),
    [mural, sectorSize, sector.row, sector.col, total],
  );

  const localGrid = useMemo(
    () => indices.map((index) => cells[index]),
    [cells, indices],
  );

  const solved = isSectorSolved(
    mural,
    sectorSize,
    sector.row,
    sector.col,
    cells,
  );
  const full = localGrid.every((cell) => cell !== 0);
  const mistakes = useMemo(
    () => (showMistakes ? wrongCells(localGrid, crop) : []),
    [showMistakes, localGrid, crop],
  );

  const givenMap = useMemo(
    () => new Map(sector.givens.map((given) => [given.index, given.value])),
    [sector.givens],
  );

  const hintIndex = useMemo(
    () =>
      findMuralHintCell(mural, cells, {
        size: sectorSize,
        row: sector.row,
        col: sector.col,
      }),
    [mural, cells, sectorSize, sector.row, sector.col],
  );


  const doneRows = useMemo(
    () =>
      clues.rows.map((clue, row) =>
        isLineDone(
          Array.from(
            { length: sectorSize },
            (_, col) => localGrid[row * sectorSize + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.rows, localGrid, sectorSize],
  );

  const doneCols = useMemo(
    () =>
      clues.cols.map((clue, col) =>
        isLineDone(
          Array.from(
            { length: sectorSize },
            (_, row) => localGrid[row * sectorSize + col] === 1,
          ),
          clue,
        ),
      ),
    [clues.cols, localGrid, sectorSize],
  );

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pushHistory = useCallback(
    (entry: Array<{ index: number; prev: Cell }>) => {
      if (entry.length === 0) return;
      history.current.push(entry);
      setHistorySize(history.current.length);
    },
    [],
  );

  const apply = (local: number) => {
    const current = stroke.current;
    if (!current || givenMap.has(local)) return;

    const index = indices[local];
    if (cells[index] === current.value) return;

    if (!current.touched.has(local)) {
      current.touched.add(local);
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

  const startStroke = (local: number, button: number) => {
    if (solved || givenMap.has(local)) return;

    const active: Tool = button === 2 ? "cross" : tool;
    const current = localGrid[local];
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
    apply(local);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (solved) return;
    if (event.button !== 0 && event.button !== 2) return;

    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-sector-cell]",
    );
    if (!target) return;

    event.preventDefault();
    startStroke(Number(target.dataset.sectorCell), event.button);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!stroke.current) return;
    if (event.pointerType === "mouse" && event.buttons === 0) {
      endStroke();
      return;
    }
    const element = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>("[data-sector-cell]");
    if (element) apply(Number(element.dataset.sectorCell));
  };

  const applyValue = (local: number, value: Cell) => {
    if (solved || givenMap.has(local)) return;
    const index = indices[local];
    if (cells[index] === value) return;
    pushHistory([{ index, prev: cells[index] }]);
    onSet(index, value);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (solved) return;
    const target = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-sector-cell]",
    );
    if (!target) return;
    const local = Number(target.dataset.sectorCell);

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      const current = localGrid[local];
      applyValue(
        local,
        tool === "erase" ? 0 : tool === "cross" ? (current === 2 ? 0 : 2) : current === 1 ? 0 : 1,
      );
    } else if (event.key === "x" || event.key === "X") {
      event.preventDefault();
      applyValue(local, localGrid[local] === 2 ? 0 : 2);
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      applyValue(local, 0);
    }
  };

  const hint = () => {
    if (solved || hints.available <= 0 || hintIndex === null) return;

    const local = indices.indexOf(hintIndex);
    if (local < 0 || givenMap.has(local)) return;

    pushHistory([{ index: hintIndex, prev: cells[hintIndex] }]);
    onSet(hintIndex, 1);
    onUseHint();
  };

  const undo = () => {
    const entry = history.current.pop();
    if (!entry) return;
    entry.forEach((item) => onSet(item.index, item.prev));
    setHistorySize(history.current.length);
  };

  const clear = () => {
    const entry = indices
      .map((index, local) => ({ index, local, prev: cells[index] }))
      .filter((item) => item.prev !== 0 && !givenMap.has(item.local))
      .map(({ index, prev }) => ({ index, prev }));
    if (entry.length === 0) return;
    pushHistory(entry);
    entry.forEach((item) => onSet(item.index, 0));
  };

  const maxRowClues = Math.max(...clues.rows.map((row) => row.length));
  const maxColClues = Math.max(...clues.cols.map((col) => col.length));
  const clueWidth = maxRowClues * 18 + 10;
  const clueHeight = maxColClues * 15 + 8;
  const cell = `min(38px, calc((min(78vw, 520px) - ${clueWidth}px) / ${sectorSize}))`;

  const boardStyle = {
    gridTemplateColumns: `${clueWidth}px repeat(${sectorSize}, ${cell})`,
    gridTemplateRows: `${clueHeight}px repeat(${sectorSize}, ${cell})`,
    "--cell": cell,
    "--clue-line": "15px",
  } as CSSProperties;

  return (
    <div
      className="sector-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sector-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sector-card">
        <header className="sector-card__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" aria-hidden="true"></span>
              {t("mural.eyebrow")} · {sectorSize} × {sectorSize}
            </p>
            <h2 id="sector-title">
              {t("mural.sector")} {number}
            </h2>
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

        <div className="sector-tools">
          <div className="segmented" role="group" aria-label={t("puzzle.tools") as string}>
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
              disabled={solved || localGrid.every((value) => value === 0)}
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
                givenMap.has(
                  hintIndex === null ? -1 : indices.indexOf(hintIndex),
                )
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

        <div className="sector-board">
          <div
            className="board"
            style={boardStyle}
            role="group"
            aria-label={`${t("mural.sector")} ${number}`}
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
              <div
                className="board__row"
                key={`row-${row}`}
                style={{ display: "contents" }}
              >
                <div
                  className={`board__clue board__clue--row${doneRows[row] ? " is-done" : ""}`}
                  aria-hidden="true"
                >
                  {clue.map((value, i) => (
                    <span key={i}>{value}</span>
                  ))}
                </div>

                {Array.from({ length: sectorSize }, (_, col) => {
                  const local = row * sectorSize + col;
                  const given = givenMap.get(local);
                  const value = given ?? localGrid[local];
                  const classes = ["board__cell"];
                  if (value === 1) classes.push("is-on");
                  if (value === 2) classes.push("is-cross");
                  if (given !== undefined) classes.push("is-given");
                  if (showMistakes && mistakes.includes(local)) {
                    classes.push("is-wrong");
                  }
                  if (col === 0) classes.push("is-first-col");
                  if (row === 0) classes.push("is-first-row");
                  if ((col + 1) % 5 === 0 && col < sectorSize - 1) {
                    classes.push("is-sep-col");
                  }
                  if ((row + 1) % 5 === 0 && row < sectorSize - 1) {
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
                      key={local}
                      type="button"
                      data-sector-cell={local}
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
          <div className="sector-done">
            <span className="sector-done__check" aria-hidden="true">
              ✓
            </span>
            <strong>{t("mural.solvedSector")}</strong>
            <button type="button" className="btn btn--shu" onClick={onClose}>
              {t("mural.toMap")}
            </button>
          </div>
        ) : null}

        {!solved && full ? (
          <div className="puzzle__error" role="status">
            <span>
              {showMistakes ? t("puzzle.error.hint") : t("mural.error")}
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
