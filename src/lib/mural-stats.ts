import { generatedMuralStats } from "@/lib/mural-stats.generated";

export type MuralDifficultyStats = {
  /** Минимум проходов Settle среди решённых секторов. */
  min: number;
  /** Максимум проходов Settle среди решённых секторов. */
  max: number;
  /** Среднее число проходов, округлено до десятых. */
  average: number;
  /** Сколько секторов не решаются проходами и требуют перебора. */
  hard: number;
};

export type MuralModeStats = {
  size: number;
  total: number;
  empty: number;
  playable: number;
  unique: number;
  ambiguous: number;
  unsolvable: number;
  difficulty: MuralDifficultyStats | null;
};

export type MuralStats = {
  id: string;
  width: number;
  height: number;
  /** Тушь в процентах, округлена до десятых. */
  ink: number;
  modes: MuralModeStats[];
};

export const muralStats: MuralStats[] = generatedMuralStats;

export function statsForMural(id: string) {
  return muralStats.find((stats) => stats.id === id);
}

export function modeStats(stats: MuralStats, size: number) {
  return stats.modes.find((mode) => mode.size === size);
}

/** Режим «Целиком» доступен только для небольших квадратов. */
export function isWholeBoardAvailable(width: number, height: number) {
  return width <= 50 && height <= 50;
}
