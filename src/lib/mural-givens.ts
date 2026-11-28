export type MuralGiven = {
  index: number;
  value: 1 | 2;
};

/**
 * Фиксированные клетки для неоднозначных секторов.
 * index — локальный индекс внутри сектора (row * size + col).
 * 1 — тушь, 2 — пусто (крестик).
 */
export const sectorGivensMap: Record<
  string,
  Partial<Record<number, Record<string, MuralGiven[]>>>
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

/**
 * Фиксированные клетки для неоднозначной картины целиком.
 * index — глобальный индекс (row * size + col).
 *
 * Для «Фудзи» 50×50 двух фиксов из секторов мало. Пошаговый подбор
 * различающихся клеток дал ещё четыре: после них решение единственное.
 */
export const wholeGivensMap: Record<string, MuralGiven[]> = {
  fuji: [
    { index: 1020, value: 2 }, // 20-20, из сектора 5×5
    { index: 1028, value: 1 }, // 20-28, из сектора 10×10
    { index: 1021, value: 1 }, // 20-21
    { index: 970, value: 2 }, // 19-20
    { index: 1070, value: 2 }, // 21-20
    { index: 971, value: 2 }, // 19-21
  ],
};

export function sectorGivens(
  muralId: string,
  sectorSize: number,
  row: number,
  col: number,
): MuralGiven[] {
  return sectorGivensMap[muralId]?.[sectorSize]?.[`${row}-${col}`] ?? [];
}

export function wholeGivens(muralId: string): MuralGiven[] {
  return wholeGivensMap[muralId] ?? [];
}
