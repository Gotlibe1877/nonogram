"use client";

import { useCallback, useRef, useState } from "react";
import type { Cell } from "@/lib/game";

export type Tool = "fill" | "cross" | "erase";

export type BoardEntry = {
  index: number;
  prev: Cell;
};

export type BoardStroke = {
  value: Cell;
  touched: Set<number>;
  entry: BoardEntry[];
};

/** Следующее значение клетки для инструмента и кнопки мыши. */
export function nextCellValue(
  current: Cell,
  tool: Tool,
  button = 0,
): Cell {
  const active: Tool = button === 2 ? "cross" : tool;

  if (active === "erase") return 0;
  if (active === "cross") return current === 2 ? 0 : 2;
  return current === 1 ? 0 : 1;
}

/** Клетки, которые нужно очистить, кроме фиксов. */
export function clearEntry(
  cells: Cell[],
  indexes: number[],
  givens: Set<number>,
): BoardEntry[] {
  return indexes
    .map((index) => ({ index, prev: cells[index] }))
    .filter((item) => item.prev !== 0 && !givens.has(item.index));
}

/** Общая история ходов: стек снимков, отмена и размер для кнопки. */
export function useBoardHistory(onSet: (index: number, value: Cell) => void) {
  const history = useRef<BoardEntry[][]>([]);
  const [historySize, setHistorySize] = useState(0);

  const pushHistory = useCallback((entry: BoardEntry[]) => {
    if (entry.length === 0) return;
    history.current.push(entry);
    setHistorySize(history.current.length);
  }, []);

  const undo = useCallback(() => {
    const entry = history.current.pop();
    if (!entry) return;
    entry.forEach((item) => onSet(item.index, item.prev));
    setHistorySize(history.current.length);
  }, [onSet]);

  const resetHistory = useCallback(() => {
    history.current = [];
    setHistorySize(0);
  }, []);

  return { historySize, pushHistory, undo, resetHistory };
}
