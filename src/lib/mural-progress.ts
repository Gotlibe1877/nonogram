import type { Cell } from "@/lib/game";
import type { Mural } from "@/lib/murals";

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
