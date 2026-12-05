import type { Cell } from "@/lib/game";
import {
  buildSectors,
  inkProgress,
  isMuralSolved,
  sectorTotals,
  type Mural,
  type Sector,
} from "@/lib/murals";

export type ParsedMuralProgress = {
  cells: Cell[] | null;
  updatedAt: string | null;
  /** Прогресс относился к другой версии картинки и отброшен. */
  stale: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCellArray(value: unknown, length: number): value is Cell[] {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every((cell) => cell === 0 || cell === 1 || cell === 2)
  );
}

/**
 * Разбирает сохранённый прогресс мурала.
 *
 * Новые записи содержат подпись решения. Старые записи без подписи
 * принимаются только для картин, которые ещё не менялись (artVersion = 1).
 */
export function parseMuralProgress(
  mural: Mural,
  data: unknown,
): ParsedMuralProgress {
  if (
    !isRecord(data) ||
    !isCellArray(data.cells, mural.width * mural.height)
  ) {
    return { cells: null, updatedAt: null, stale: false };
  }

  const updatedAt = typeof data.updatedAt === "string" ? data.updatedAt : null;
  const signature = typeof data.signature === "string" ? data.signature : null;
  const artVersion =
    typeof data.artVersion === "number" &&
    Number.isInteger(data.artVersion) &&
    data.artVersion > 0
      ? data.artVersion
      : null;

  if (signature !== null) {
    if (signature !== mural.signature) {
      return { cells: null, updatedAt: null, stale: true };
    }
    return { cells: data.cells, updatedAt, stale: false };
  }

  if (artVersion !== null && artVersion !== mural.artVersion) {
    return { cells: null, updatedAt: null, stale: true };
  }

  if (artVersion === null && mural.artVersion > 1) {
    return { cells: null, updatedAt: null, stale: true };
  }

  return { cells: data.cells, updatedAt, stale: false };
}

export type MuralSnapshot = {
  solved: number;
  total: number;
  percent: number;
  assembled: boolean;
  cells: Cell[];
};

/** Снимок прогресса картины для главной, страницы и кабинета. */
export function muralSnapshot(
  mural: Mural,
  cells: Cell[],
  sectors?: Sector[][],
): MuralSnapshot {
  const size = mural.sectorSizes.includes(10) ? 10 : mural.sectorSizes[0];
  const built = sectors ?? buildSectors(mural, size, cells);
  const ink = inkProgress(mural, cells);
  const assembled = isMuralSolved(mural, cells);

  return {
    ...sectorTotals(mural, built),
    percent: assembled
      ? 100
      : ink.total === 0
        ? 0
        : Number(((ink.done / ink.total) * 100).toFixed(1)),
    assembled,
    cells,
  };
}

/** Готовое тело записи: клетки, дата, подпись и версия рисунка. */
export function muralProgressPayload(
  mural: Mural,
  cells: Cell[],
  updatedAt = new Date().toISOString(),
) {
  return {
    cells,
    updatedAt,
    signature: mural.signature,
    artVersion: mural.artVersion,
  };
}
