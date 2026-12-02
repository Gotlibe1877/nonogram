import type { Cell } from "@/lib/game";
import {
  HINT_LIMIT,
  initialHints,
  parseHintState,
  type HintState,
} from "@/lib/hints";
import {
  isAvatarId,
  readAvatar,
  saveAvatar,
} from "@/lib/avatars";
import { muralHintsKey, readMuralHints } from "@/lib/mural-hints";
import { parseMuralProgress } from "@/lib/mural-progress";
import {
  normalizeRating,
  readRating,
  saveRating,
} from "@/lib/ratings";
import {
  buildSectors,
  inkProgress,
  isMuralSolved,
  murals,
  sectorTotals,
  type Mural,
} from "@/lib/murals";
import { puzzles, type Puzzle } from "@/lib/puzzles";

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export const puzzleProgressKey = (id: string) => `nonogram:puzzle:${id}`;
export const puzzleBestKey = (id: string) => `nonogram:best:${id}`;
export const puzzleHintsKey = (id: string) => `nonogram:hints:${id}`;
export const muralProgressKey = (id: string) => `nonogram:mural:${id}`;

export type InkProgress = { done: number; total: number };

export type PuzzleAccount = {
  puzzle: Puzzle;
  grid: Cell[] | null;
  solved: boolean;
  started: boolean;
  elapsed: number;
  best: number | null;
  hints: HintState;
  ink: InkProgress;
};

export type MuralMode = { size: number; total: number; solved: number };

export type MuralAccount = {
  mural: Mural;
  cells: Cell[] | null;
  updatedAt: string | null;
  assembled: boolean;
  ink: InkProgress;
  hints: HintState;
  rating: number;
  modes: MuralMode[];
};

export type AccountTotals = {
  puzzlesSolved: number;
  puzzlesTotal: number;
  sectorsSolved: number;
  sectorsTotal: number;
  muralsAssembled: number;
  muralsTotal: number;
  hintsUsed: number;
};

export type AccountSummary = {
  puzzles: PuzzleAccount[];
  murals: MuralAccount[];
  totals: AccountTotals;
  avatar: string | null;
};

export type ExportPuzzle = {
  grid: Cell[];
  elapsed: number;
  won: boolean;
  best: number | null;
  hints: HintState;
};

export type ExportMural = {
  cells: Cell[];
  updatedAt: string | null;
  hints: HintState;
  signature?: string;
  artVersion?: number;
};

export type AccountExport = {
  app: "nonogram";
  version: 1;
  exportedAt: string;
  avatar: string | null;
  puzzles: Record<string, ExportPuzzle>;
  murals: Record<string, ExportMural>;
  ratings?: Record<string, number>;
};

export type ParseExportResult =
  | { ok: true; data: AccountExport }
  | { ok: false };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseJson(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function isCell(value: unknown): value is Cell {
  return value === 0 || value === 1 || value === 2;
}

export function isCellArray(value: unknown, length: number): value is Cell[] {
  return (
    Array.isArray(value) &&
    value.length === length &&
    value.every(isCell)
  );
}

function clampInt(value: unknown, min: number, max: number, fallback: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function puzzleInk(puzzle: Puzzle, grid: Cell[] | null): InkProgress {
  let total = 0;
  let done = 0;

  for (let row = 0; row < puzzle.size; row += 1) {
    for (let col = 0; col < puzzle.size; col += 1) {
      if (puzzle.solution[row][col] !== "#") continue;
      total += 1;
      if (grid?.[row * puzzle.size + col] === 1) done += 1;
    }
  }

  return { done, total };
}

export function readPuzzleAccount(
  storage: StorageLike | null,
  puzzle: Puzzle,
  now: number,
): PuzzleAccount {
  const total = puzzle.size * puzzle.size;
  const raw = storage?.getItem(puzzleProgressKey(puzzle.id)) ?? null;
  const data = parseJson(raw);

  let grid: Cell[] | null = null;
  let elapsed = 0;
  let won = false;
  let legacyHints = 0;

  if (isRecord(data)) {
    if (isCellArray(data.grid, total)) grid = data.grid;
    if (typeof data.elapsed === "number" && Number.isFinite(data.elapsed)) {
      elapsed = Math.max(0, Math.floor(data.elapsed));
    }
    won = data.won === true;
    if (typeof data.hints === "number" && Number.isFinite(data.hints)) {
      legacyHints = Math.max(0, Math.floor(data.hints));
    }
  }

  const bestRaw = storage?.getItem(puzzleBestKey(puzzle.id)) ?? null;
  let best: number | null = null;
  if (bestRaw !== null) {
    const value = Number(bestRaw);
    if (Number.isFinite(value) && value >= 0) best = Math.floor(value);
  }

  const hints = parseHintState(
    storage?.getItem(puzzleHintsKey(puzzle.id)) ?? null,
    now,
    legacyHints,
  );

  return {
    puzzle,
    grid,
    solved: won,
    started:
      won ||
      elapsed > 0 ||
      (grid?.some((cell) => cell !== 0) ?? false),
    elapsed,
    best,
    hints,
    ink: puzzleInk(puzzle, grid),
  };
}

export function readMuralAccount(
  storage: StorageLike | null,
  mural: Mural,
  now: number,
): MuralAccount {
  const total = mural.width * mural.height;
  const raw = storage?.getItem(muralProgressKey(mural.id)) ?? null;
  const data = parseJson(raw);

  const parsed = parseMuralProgress(mural, data);
  const cells = parsed.cells;
  const updatedAt = parsed.updatedAt;

  const safeCells = cells ?? (Array(total).fill(0) as Cell[]);
  const hints = readMuralHints(storage, mural.id, now);

  return {
    mural,
    cells,
    updatedAt,
    assembled: cells !== null && isMuralSolved(mural, safeCells),
    ink: inkProgress(mural, safeCells),
    hints,
    rating: readRating(storage, mural.id),
    modes: mural.sectorSizes.map((size) => ({
      size,
      ...sectorTotals(mural, buildSectors(mural, size, safeCells)),
    })),
  };
}

export function collectAccount(
  storage: StorageLike | null,
  now: number,
): AccountSummary {
  const puzzleAccounts = puzzles.map((puzzle) =>
    readPuzzleAccount(storage, puzzle, now),
  );
  const muralAccounts = murals.map((mural) =>
    readMuralAccount(storage, mural, now),
  );

  const sectors = muralAccounts.flatMap((mural) => mural.modes);

  return {
    puzzles: puzzleAccounts,
    murals: muralAccounts,
    avatar: readAvatar(storage),
    totals: {
      puzzlesSolved: puzzleAccounts.filter((puzzle) => puzzle.solved).length,
      puzzlesTotal: puzzleAccounts.length,
      sectorsSolved: sectors.reduce((sum, mode) => sum + mode.solved, 0),
      sectorsTotal: sectors.reduce((sum, mode) => sum + mode.total, 0),
      muralsAssembled: muralAccounts.filter((mural) => mural.assembled).length,
      muralsTotal: muralAccounts.length,
      hintsUsed:
        puzzleAccounts.reduce((sum, puzzle) => sum + puzzle.hints.used, 0) +
        muralAccounts.reduce((sum, mural) => sum + mural.hints.used, 0),
    },
  };
}

export function buildExport(
  storage: StorageLike | null,
  now: number,
): AccountExport {
  const summary = collectAccount(storage, now);

  return {
    app: "nonogram",
    version: 1,
    exportedAt: new Date(now).toISOString(),
    avatar: summary.avatar,
    puzzles: Object.fromEntries(
      summary.puzzles.map((puzzle) => [
        puzzle.puzzle.id,
        {
          grid:
            puzzle.grid ??
            (Array(puzzle.puzzle.size * puzzle.puzzle.size).fill(0) as Cell[]),
          elapsed: puzzle.elapsed,
          won: puzzle.solved,
          best: puzzle.best,
          hints: puzzle.hints,
        },
      ]),
    ),
    murals: Object.fromEntries(
      summary.murals.map((mural) => [
        mural.mural.id,
        {
          cells:
            mural.cells ??
            (Array(mural.mural.width * mural.mural.height).fill(0) as Cell[]),
          updatedAt: mural.updatedAt,
          hints: mural.hints,
          signature: mural.mural.signature,
          artVersion: mural.mural.artVersion,
        },
      ]),
    ),
    ratings: Object.fromEntries(
      summary.murals
        .filter((mural) => mural.rating > 0)
        .map((mural) => [mural.mural.id, mural.rating]),
    ),
  };
}

function normalizeExportHints(value: unknown): HintState | null {
  if (!isRecord(value)) return null;

  const available = clampInt(value.available, 0, HINT_LIMIT, -1);
  const nextAt = value.nextAt;
  const used = clampInt(value.used, 0, Number.MAX_SAFE_INTEGER, -1);

  if (available < 0 || used < 0) return null;
  if (typeof nextAt !== "number" || !Number.isFinite(nextAt) || nextAt < 0) {
    return null;
  }

  return { available, nextAt: Math.floor(nextAt), used };
}

function normalizeExportPuzzle(
  value: unknown,
  puzzle: Puzzle,
): ExportPuzzle | null {
  if (!isRecord(value)) return null;
  if (!isCellArray(value.grid, puzzle.size * puzzle.size)) return null;

  if (
    typeof value.elapsed !== "number" ||
    !Number.isFinite(value.elapsed) ||
    value.elapsed < 0
  ) {
    return null;
  }

  if (typeof value.won !== "boolean") return null;

  let best: number | null = null;
  if (value.best !== null && value.best !== undefined) {
    if (
      typeof value.best !== "number" ||
      !Number.isFinite(value.best) ||
      value.best < 0
    ) {
      return null;
    }
    best = Math.floor(value.best);
  }

  const hints = normalizeExportHints(value.hints);
  if (!hints) return null;

  return {
    grid: value.grid,
    elapsed: Math.floor(value.elapsed),
    won: value.won,
    best,
    hints,
  };
}

function normalizeExportMural(
  value: unknown,
  mural: Mural,
): ExportMural | null {
  if (!isRecord(value)) return null;
  if (!isCellArray(value.cells, mural.width * mural.height)) return null;
  if (value.updatedAt !== null && typeof value.updatedAt !== "string") {
    return null;
  }

  const hints =
    value.hints === undefined
      ? initialHints()
      : normalizeExportHints(value.hints);
  if (!hints) return null;

  let signature: string | undefined;
  if (value.signature !== undefined) {
    if (typeof value.signature !== "string") return null;
    signature = value.signature;
  }

  let artVersion: number | undefined;
  if (value.artVersion !== undefined) {
    if (
      typeof value.artVersion !== "number" ||
      !Number.isInteger(value.artVersion) ||
      value.artVersion < 1
    ) {
      return null;
    }
    artVersion = value.artVersion;
  }

  if (signature !== undefined) {
    if (signature !== mural.signature) return null;
  } else if (artVersion !== undefined) {
    if (artVersion !== mural.artVersion) return null;
  } else if (mural.artVersion > 1) {
    return null;
  }

  return {
    cells: value.cells,
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : null,
    hints,
    signature,
    artVersion,
  };
}

/** Проверяет файл и оставляет только известные головоломки и муралы. */
export function parseExport(text: string): ParseExportResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(text) as unknown;
  } catch {
    return { ok: false };
  }

  if (
    !isRecord(parsed) ||
    parsed.app !== "nonogram" ||
    parsed.version !== 1
  ) {
    return { ok: false };
  }

  const avatar = isAvatarId(parsed.avatar) ? parsed.avatar : null;
  const puzzleSource = isRecord(parsed.puzzles) ? parsed.puzzles : {};
  const muralSource = isRecord(parsed.murals) ? parsed.murals : {};
  const exportedPuzzles: AccountExport["puzzles"] = {};
  const exportedMurals: AccountExport["murals"] = {};
  let count = 0;

  for (const puzzle of puzzles) {
    const raw = puzzleSource[puzzle.id];
    if (raw === undefined) continue;

    const normalized = normalizeExportPuzzle(raw, puzzle);
    if (!normalized) return { ok: false };

    exportedPuzzles[puzzle.id] = normalized;
    count += 1;
  }

  for (const mural of murals) {
    const raw = muralSource[mural.id];
    if (raw === undefined) continue;

    const normalized = normalizeExportMural(raw, mural);
    if (!normalized) return { ok: false };

    exportedMurals[mural.id] = normalized;
    count += 1;
  }

  if (count === 0) return { ok: false };

  let exportedRatings: Record<string, number> | undefined;
  if (parsed.ratings !== undefined) {
    if (!isRecord(parsed.ratings)) return { ok: false };
    exportedRatings = {};

    for (const mural of murals) {
      const raw = parsed.ratings[mural.id];
      if (raw === undefined) continue;
      const rating = normalizeRating(raw);
      if (rating === 0) return { ok: false };
      exportedRatings[mural.id] = rating;
    }
  }

  return {
    ok: true,
    data: {
      app: "nonogram",
      version: 1,
      exportedAt:
        typeof parsed.exportedAt === "string"
          ? parsed.exportedAt
          : new Date().toISOString(),
      avatar,
      puzzles: exportedPuzzles,
      murals: exportedMurals,
      ratings: exportedRatings,
    },
  };
}

/** Удаляет прогресс головоломок и муралов; язык и тема остаются. */
export function resetProgress(storage: StorageLike) {
  for (const puzzle of puzzles) {
    storage.removeItem(puzzleProgressKey(puzzle.id));
    storage.removeItem(puzzleBestKey(puzzle.id));
    storage.removeItem(puzzleHintsKey(puzzle.id));
  }

  for (const mural of murals) {
    storage.removeItem(muralProgressKey(mural.id));
    storage.removeItem(muralHintsKey(mural.id));
  }
}

/** Заменяет текущий прогресс данными из проверенного файла. */
export function applyExport(storage: StorageLike, data: AccountExport) {
  resetProgress(storage);
  saveAvatar(storage, data.avatar);

  for (const [id, item] of Object.entries(data.puzzles)) {
    storage.setItem(
      puzzleProgressKey(id),
      JSON.stringify({
        grid: item.grid,
        elapsed: item.elapsed,
        won: item.won,
      }),
    );

    if (item.best === null) {
      storage.removeItem(puzzleBestKey(id));
    } else {
      storage.setItem(puzzleBestKey(id), String(item.best));
    }

    storage.setItem(puzzleHintsKey(id), JSON.stringify(item.hints));
  }

  if (data.ratings) {
    for (const mural of murals) {
      saveRating(storage, mural.id, data.ratings[mural.id] ?? 0);
    }
  }

  for (const [id, item] of Object.entries(data.murals)) {
    const mural = murals.find((entry) => entry.id === id);
    storage.setItem(
      muralProgressKey(id),
      JSON.stringify({
        cells: item.cells,
        updatedAt: item.updatedAt ?? new Date().toISOString(),
        ...(mural
          ? { signature: mural.signature, artVersion: mural.artVersion }
          : {}),
      }),
    );
    storage.setItem(muralHintsKey(id), JSON.stringify(item.hints));
  }
}
