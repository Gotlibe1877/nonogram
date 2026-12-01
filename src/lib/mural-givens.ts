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
      "1-18": [{ index: 5, value: 1 }],
      "2-19": [{ index: 1, value: 1 }],
      "2-20": [{ index: 10, value: 1 }],
      "3-15": [{ index: 2, value: 1 }],
      "4-19": [{ index: 0, value: 1 }],
      "6-5": [{ index: 0, value: 1 }],
      "6-9": [{ index: 0, value: 2 }],
      "7-0": [{ index: 7, value: 2 }],
      "8-33": [{ index: 0, value: 2 }],
      "9-6": [{ index: 0, value: 2 }],
    },
    10: {
      "1-4": [{ index: 54, value: 1 }],
      "1-7": [{ index: 6, value: 1 }],
      "1-8": [{ index: 0, value: 1 }],
      "1-9": [{ index: 6, value: 1 }],
    },
  },
  castle: {
    5: {
      "16-14": [{ index: 2, value: 2 }],
      "19-12": [{ index: 0, value: 1 }],
      "29-20": [{ index: 0, value: 1 }],
      "33-7": [{ index: 0, value: 1 }],
      "33-32": [{ index: 0, value: 2 }],
      "35-3": [{ index: 0, value: 1 }],
      "35-35": [{ index: 0, value: 2 }],
      "36-25": [{ index: 0, value: 2 }],
      "37-6": [{ index: 0, value: 1 }],
      "37-38": [{ index: 0, value: 2 }],
    },
    10: {
      "10-16": [{ index: 0, value: 2 }],
      "12-3": [{ index: 30, value: 2 }],
      "14-10": [{ index: 20, value: 1 }],
    },
  },
  samurai: {
    5: {
      "1-13": [{ index: 16, value: 1 }],
      "1-16": [{ index: 5, value: 2 }, { index: 13, value: 1 }],
      "1-30": [{ index: 0, value: 1 }],
      "1-31": [{ index: 10, value: 1 }],
      "2-13": [{ index: 1, value: 2 }],
      "2-14": [{ index: 0, value: 1 }],
      "3-12": [{ index: 10, value: 2 }],
      "4-10": [{ index: 12, value: 2 }, { index: 8, value: 2 }],
      "4-11": [{ index: 7, value: 2 }, { index: 0, value: 2 }, { index: 5, value: 1 }],
      "4-12": [{ index: 2, value: 2 }, { index: 10, value: 1 }],
      "5-11": [{ index: 12, value: 2 }],
      "5-12": [{ index: 0, value: 2 }],
      "5-15": [{ index: 8, value: 2 }, { index: 0, value: 2 }, { index: 5, value: 1 }, { index: 1, value: 1 }],
      "7-13": [{ index: 1, value: 1 }],
      "8-22": [{ index: 0, value: 2 }],
      "9-1": [{ index: 7, value: 1 }],
      "9-11": [{ index: 11, value: 2 }],
      "10-10": [{ index: 7, value: 2 }],
      "10-16": [{ index: 3, value: 2 }],
      "10-18": [{ index: 10, value: 2 }],
      "10-22": [{ index: 8, value: 2 }],
      "11-21": [{ index: 10, value: 1 }],
      "12-21": [{ index: 2, value: 1 }],
      "13-1": [{ index: 11, value: 1 }],
      "13-8": [{ index: 10, value: 2 }],
      "13-20": [{ index: 0, value: 2 }],
      "14-1": [{ index: 15, value: 1 }],
      "14-14": [{ index: 13, value: 1 }, { index: 7, value: 2 }, { index: 17, value: 2 }, { index: 8, value: 2 }],
      "14-22": [{ index: 2, value: 1 }],
      "23-8": [{ index: 0, value: 2 }],
      "24-0": [{ index: 3, value: 2 }],
      "24-9": [{ index: 2, value: 2 }],
      "25-3": [{ index: 5, value: 2 }],
      "25-9": [{ index: 0, value: 2 }],
      "25-20": [{ index: 0, value: 1 }],
      "27-19": [{ index: 5, value: 1 }],
      "28-25": [{ index: 5, value: 1 }],
      "29-32": [{ index: 5, value: 1 }],
      "30-31": [{ index: 5, value: 1 }],
      "31-23": [{ index: 0, value: 1 }],
      "32-24": [{ index: 0, value: 1 }],
      "33-0": [{ index: 2, value: 2 }],
      "33-9": [{ index: 0, value: 2 }],
      "33-24": [{ index: 18, value: 1 }],
      "34-4": [{ index: 11, value: 2 }],
      "34-32": [{ index: 10, value: 1 }],
      "35-36": [{ index: 5, value: 1 }],
      "37-33": [{ index: 10, value: 1 }],
    },
    10: {
      "0-6": [{ index: 86, value: 1 }],
      "0-8": [{ index: 60, value: 2 }, { index: 73, value: 1 }],
      "1-6": [{ index: 46, value: 1 }, { index: 6, value: 2 }],
      "2-5": [{ index: 77, value: 2 }, { index: 36, value: 2 }, { index: 46, value: 2 }, { index: 76, value: 2 }, { index: 2, value: 2 }, { index: 32, value: 2 }, { index: 42, value: 1 }, { index: 25, value: 2 }, { index: 3, value: 2 }, { index: 27, value: 2 }, { index: 5, value: 2 }, { index: 35, value: 2 }, { index: 75, value: 2 }, { index: 13, value: 2 }],
      "2-7": [{ index: 65, value: 1 }],
      "3-7": [{ index: 54, value: 1 }, { index: 1, value: 1 }],
      "4-0": [{ index: 67, value: 1 }],
      "4-5": [{ index: 76, value: 2 }],
      "4-11": [{ index: 0, value: 2 }],
      "6-0": [{ index: 76, value: 1 }],
      "6-4": [{ index: 70, value: 2 }],
      "6-10": [{ index: 50, value: 2 }, { index: 7, value: 1 }],
      "7-7": [{ index: 24, value: 2 }, { index: 3, value: 2 }, { index: 13, value: 2 }, { index: 4, value: 2 }],
      "10-11": [{ index: 31, value: 2 }],
      "12-2": [{ index: 60, value: 1 }],
      "12-4": [{ index: 55, value: 2 }],
      "14-13": [{ index: 27, value: 1 }],
      "14-15": [{ index: 50, value: 1 }],
      "16-3": [{ index: 0, value: 1 }],
      "16-12": [{ index: 83, value: 1 }, { index: 0, value: 1 }],
      "17-2": [{ index: 30, value: 2 }],
      "17-16": [{ index: 20, value: 1 }],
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
