export type SectorGiven = {
  index: number;
  value: 1 | 2;
};

/**
 * Фиксированные клетки для неоднозначных секторов.
 * index — локальный индекс внутри сектора (row * size + col).
 * 1 — тушь, 2 — пусто (крестик).
 */
export const muralGivens: Record<
  string,
  Partial<Record<number, Record<string, SectorGiven[]>>>
> = {
  fuji: {
    5: {
      "4-4": [{ index: 0, value: 2 }],
      "4-5": [{ index: 3, value: 1 }],
    },
    10: {
      "2-2": [
        { index: 0, value: 2 },
        { index: 8, value: 1 },
      ],
    },
  },
};

export function sectorGivens(
  muralId: string,
  sectorSize: number,
  row: number,
  col: number,
): SectorGiven[] {
  return muralGivens[muralId]?.[sectorSize]?.[`${row}-${col}`] ?? [];
}
