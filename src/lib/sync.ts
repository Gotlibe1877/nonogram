import {
  applyExport,
  buildExport,
  type AccountExport,
  type ExportMural,
  type ExportPuzzle,
} from "@/lib/account";
import {
  fetchCloudProgress,
  saveCloudProgress,
  type CloudAuth,
} from "@/lib/api";

function timeOf(value: string | null | undefined) {
  if (!value) return 0;
  const stamp = Date.parse(value);
  return Number.isFinite(stamp) ? stamp : 0;
}

function puzzleScore(item: ExportPuzzle) {
  return (item.won ? 1_000_000_000 : 0) + item.elapsed;
}

function mergePuzzle(
  local: ExportPuzzle | undefined,
  remote: ExportPuzzle | undefined,
): ExportPuzzle | undefined {
  if (!local) return remote;
  if (!remote) return local;

  const chosen = puzzleScore(remote) > puzzleScore(local) ? remote : local;
  const best =
    local.best === null
      ? remote.best
      : remote.best === null
        ? local.best
        : Math.min(local.best, remote.best);

  return { ...chosen, best };
}

function mergeMural(
  local: ExportMural | undefined,
  remote: ExportMural | undefined,
): ExportMural | undefined {
  if (!local) return remote;
  if (!remote) return local;
  return timeOf(remote.updatedAt) > timeOf(local.updatedAt) ? remote : local;
}

/**
 * Слияние локального и облачного экспорта.
 * Мурал выбирается по updatedAt, головоломка — по победе и времени.
 * Рейтинги берут максимум, аватар — локальный, если он есть.
 */
export function mergeAccountExports(
  local: AccountExport,
  remote: AccountExport | null,
): AccountExport {
  if (!remote) return local;

  const puzzles: AccountExport["puzzles"] = {};
  const ids = new Set([
    ...Object.keys(local.puzzles),
    ...Object.keys(remote.puzzles),
  ]);
  for (const id of ids) {
    const merged = mergePuzzle(local.puzzles[id], remote.puzzles[id]);
    if (merged) puzzles[id] = merged;
  }

  const murals: AccountExport["murals"] = {};
  const muralIds = new Set([
    ...Object.keys(local.murals),
    ...Object.keys(remote.murals),
  ]);
  for (const id of muralIds) {
    const merged = mergeMural(local.murals[id], remote.murals[id]);
    if (merged) murals[id] = merged;
  }

  const ratings: Record<string, number> = {};
  for (const id of new Set([
    ...Object.keys(local.ratings ?? {}),
    ...Object.keys(remote.ratings ?? {}),
  ])) {
    ratings[id] = Math.max(local.ratings?.[id] ?? 0, remote.ratings?.[id] ?? 0);
  }

  return {
    app: "nonogram",
    version: 1,
    exportedAt: new Date().toISOString(),
    avatar: local.avatar ?? remote.avatar,
    puzzles,
    murals,
    ratings,
  };
}

/** Подтягивает облако, сливает с локальным, применяет и сохраняет. */
export async function syncCloud(
  auth: CloudAuth,
  storage: Storage,
): Promise<AccountExport> {
  const local = buildExport(storage, Date.now());
  const remote = await fetchCloudProgress(auth);
  const merged = mergeAccountExports(local, remote?.data ?? null);

  applyExport(storage, merged);
  await saveCloudProgress(auth, remote?.id ?? null, merged);

  return merged;
}
