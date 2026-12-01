"use client";

import { useEffect, useRef } from "react";
import type { Cell } from "@/lib/game";
import type { Mural } from "@/lib/murals";

/**
 * Пиксельное превью картины: показывает только уже закрашенные верные клетки.
 * Пустые клетки остаются фоном, поэтому картина проявляется по мере решения.
 */
export function MuralPreview({
  mural,
  cells,
  gridStep = 10,
}: {
  mural: Mural;
  cells: Cell[] | null;
  /** Шаг едва заметной сетки; в админке совпадает с размером сектора. */
  gridStep?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const width = mural.width;
    const height = mural.height;
    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);

    // Едва заметная сетка секторов, чтобы пустая карточка не выглядела полой.
    context.fillStyle = "rgba(27, 25, 22, 0.09)";
    for (let index = gridStep; index < width; index += gridStep) {
      context.fillRect(index, 0, 1, height);
    }
    for (let index = gridStep; index < height; index += gridStep) {
      context.fillRect(0, index, width, 1);
    }

    if (!cells) return;

    context.fillStyle = "#1b1916";
    for (let row = 0; row < height; row += 1) {
      for (let col = 0; col < width; col += 1) {
        if (
          cells[row * width + col] === 1 &&
          mural.solution[row][col] === "#"
        ) {
          context.fillRect(col, row, 1, 1);
        }
      }
    }
  }, [mural, cells, gridStep]);

  return (
    <canvas
      ref={canvasRef}
      className="mural-card__canvas"
      width={mural.width}
      height={mural.height}
      aria-hidden="true"
    />
  );
}
