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
  car: {
    5: {
      "2-61": [{ index: 0, value: 1 }],
      "4-40": [{ index: 0, value: 1 }],
      "6-33": [{ index: 0, value: 1 }],
      "8-30": [{ index: 0, value: 2 }],
      "9-74": [{ index: 0, value: 1 }],
      "11-54": [{ index: 0, value: 1 }],
      "12-44": [{ index: 0, value: 1 }],
      "13-10": [{ index: 0, value: 1 }],
      "13-82": [{ index: 0, value: 1 }],
      "16-103": [{ index: 0, value: 2 }],
      "21-110": [{ index: 0, value: 2 }],
      "26-20": [{ index: 0, value: 1 }],
      "27-67": [{ index: 0, value: 1 }],
      "28-44": [{ index: 0, value: 2 }],
      "29-87": [{ index: 0, value: 1 }],
      "30-20": [{ index: 0, value: 2 }],
    },
  },
  portrait: {
    5: {
      "1-14": [{ index: 0, value: 1 }],
      "11-4": [{ index: 0, value: 1 }],
      "11-7": [{ index: 0, value: 1 }],
      "11-11": [{ index: 0, value: 1 }],
      "13-2": [{ index: 1, value: 1 }],
      "15-6": [{ index: 0, value: 2 }],
      "16-5": [{ index: 0, value: 2 }],
      "17-5": [{ index: 12, value: 2 }],
      "19-9": [{ index: 0, value: 2 }],
      "19-14": [{ index: 0, value: 2 }],
    },
    10: {
      "0-7": [{ index: 50, value: 1 }],
      "6-4": [{ index: 3, value: 2 }],
      "7-3": [{ index: 30, value: 2 }],
      "8-2": [
        { index: 77, value: 2 },
        { index: 4, value: 2 },
        { index: 5, value: 2 },
        { index: 7, value: 2 },
      ],
      "9-4": [{ index: 40, value: 2 }],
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
