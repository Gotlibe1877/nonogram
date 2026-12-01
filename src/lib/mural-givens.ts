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
      "2-32": [{ index: 7, value: 1 }],
      "3-32": [{ index: 15, value: 2 }],
      "3-62": [{ index: 0, value: 1 }],
      "5-27": [{ index: 0, value: 1 }],
      "8-22": [{ index: 0, value: 2 }],
      "8-24": [{ index: 10, value: 2 }, { index: 18, value: 1 }, { index: 12, value: 2 }],
      "9-21": [{ index: 16, value: 1 }, { index: 0, value: 2 }],
      "9-26": [{ index: 0, value: 2 }],
      "10-25": [{ index: 0, value: 2 }],
      "10-29": [{ index: 12, value: 2 }, { index: 0, value: 1 }],
      "10-30": [{ index: 0, value: 2 }],
      "10-31": [{ index: 0, value: 1 }],
      "11-23": [{ index: 0, value: 2 }],
      "13-30": [{ index: 17, value: 1 }],
      "14-26": [{ index: 3, value: 1 }],
      "14-43": [{ index: 0, value: 1 }],
      "16-43": [{ index: 0, value: 1 }],
      "17-33": [{ index: 12, value: 2 }, { index: 0, value: 2 }],
      "17-43": [{ index: 2, value: 2 }],
      "18-37": [{ index: 2, value: 1 }],
      "18-39": [{ index: 0, value: 1 }],
      "18-41": [{ index: 3, value: 2 }],
      "19-42": [{ index: 0, value: 2 }],
      "20-35": [{ index: 0, value: 2 }, { index: 5, value: 2 }, { index: 1, value: 1 }],
      "20-38": [{ index: 7, value: 1 }],
      "21-33": [{ index: 5, value: 2 }],
      "21-37": [{ index: 7, value: 2 }, { index: 0, value: 2 }],
      "25-32": [{ index: 0, value: 2 }],
      "25-39": [{ index: 0, value: 2 }],
      "28-29": [{ index: 12, value: 2 }],
      "29-29": [{ index: 0, value: 2 }],
      "30-3": [{ index: 15, value: 2 }],
      "33-40": [{ index: 0, value: 1 }],
      "45-70": [{ index: 0, value: 1 }],
      "46-34": [{ index: 0, value: 2 }],
      "49-20": [{ index: 10, value: 2 }],
      "51-21": [{ index: 17, value: 2 }],
      "52-14": [{ index: 5, value: 1 }],
      "53-31": [{ index: 0, value: 1 }],
      "53-32": [{ index: 5, value: 1 }],
      "56-39": [{ index: 15, value: 2 }],
      "56-40": [{ index: 15, value: 1 }],
      "59-15": [{ index: 5, value: 2 }],
      "59-16": [{ index: 5, value: 1 }],
      "59-54": [{ index: 10, value: 1 }],
      "61-15": [{ index: 13, value: 2 }],
      "61-47": [{ index: 0, value: 2 }],
      "61-73": [{ index: 0, value: 2 }],
      "63-44": [{ index: 0, value: 2 }],
      "64-10": [{ index: 0, value: 1 }],
      "67-0": [{ index: 13, value: 2 }],
      "69-67": [{ index: 0, value: 1 }],
      "71-52": [{ index: 0, value: 2 }],
    },
    10: {
      "1-13": [{ index: 73, value: 1 }],
      "1-16": [{ index: 83, value: 1 }, { index: 10, value: 2 }, { index: 12, value: 1 }],
      "4-10": [{ index: 44, value: 2 }, { index: 45, value: 2 }, { index: 84, value: 2 }],
      "4-12": [{ index: 3, value: 2 }],
      "6-21": [{ index: 74, value: 2 }],
      "7-13": [{ index: 3, value: 1 }],
      "8-34": [{ index: 40, value: 2 }],
      "9-18": [{ index: 7, value: 1 }],
      "9-20": [{ index: 8, value: 2 }],
      "9-21": [{ index: 40, value: 2 }],
      "10-16": [{ index: 65, value: 2 }],
      "10-18": [{ index: 67, value: 2 }, { index: 50, value: 2 }, { index: 55, value: 2 }, { index: 70, value: 2 }],
      "13-20": [{ index: 10, value: 2 }],
      "14-26": [{ index: 3, value: 1 }],
      "24-8": [{ index: 0, value: 2 }, { index: 4, value: 2 }],
      "24-10": [{ index: 70, value: 2 }],
      "25-10": [{ index: 87, value: 2 }],
      "25-20": [{ index: 0, value: 1 }],
      "26-7": [{ index: 10, value: 1 }],
      "27-22": [{ index: 10, value: 1 }],
      "29-27": [{ index: 70, value: 1 }],
      "30-7": [{ index: 0, value: 2 }, { index: 78, value: 2 }],
      "34-4": [{ index: 41, value: 2 }],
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
