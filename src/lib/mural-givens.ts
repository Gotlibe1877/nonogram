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
  scream: {
    5: {
      "1-38": [{ index: 0, value: 1 }],
      "2-0": [{ index: 2, value: 1 }],
      "2-1": [{ index: 10, value: 1 }],
      "4-28": [{ index: 0, value: 2 }],
      "4-38": [{ index: 0, value: 2 }, { index: 2, value: 2 }, { index: 10, value: 2 }],
      "5-2": [{ index: 5, value: 2 }],
      "5-10": [{ index: 0, value: 1 }],
      "5-14": [{ index: 0, value: 2 }],
      "5-33": [{ index: 0, value: 1 }],
      "6-1": [{ index: 0, value: 2 }],
      "6-22": [{ index: 0, value: 1 }],
      "7-38": [{ index: 5, value: 1 }],
      "8-2": [{ index: 0, value: 2 }],
      "11-7": [{ index: 0, value: 1 }],
      "11-17": [{ index: 0, value: 1 }],
      "11-38": [{ index: 11, value: 1 }, { index: 5, value: 1 }],
      "12-9": [{ index: 0, value: 1 }],
      "14-39": [{ index: 5, value: 2 }],
      "15-37": [{ index: 0, value: 2 }],
      "16-35": [{ index: 0, value: 2 }],
      "17-36": [{ index: 0, value: 1 }],
      "21-39": [{ index: 1, value: 1 }],
      "22-35": [{ index: 0, value: 2 }],
      "22-38": [{ index: 5, value: 2 }],
      "23-29": [{ index: 15, value: 2 }],
      "23-36": [{ index: 0, value: 1 }],
      "23-37": [{ index: 16, value: 1 }, { index: 10, value: 2 }, { index: 13, value: 2 }, { index: 15, value: 2 }],
      "23-38": [{ index: 5, value: 2 }],
      "23-39": [{ index: 1, value: 1 }],
      "24-15": [{ index: 0, value: 2 }],
      "24-38": [{ index: 5, value: 2 }],
      "25-10": [{ index: 5, value: 2 }],
      "25-34": [{ index: 15, value: 2 }],
      "25-35": [{ index: 6, value: 2 }],
      "25-36": [{ index: 7, value: 2 }, { index: 0, value: 2 }, { index: 1, value: 1 }],
      "26-28": [{ index: 10, value: 2 }],
      "26-29": [{ index: 6, value: 1 }, { index: 0, value: 2 }, { index: 3, value: 2 }, { index: 5, value: 2 }],
      "26-31": [{ index: 16, value: 2 }],
      "26-32": [{ index: 11, value: 1 }, { index: 5, value: 2 }, { index: 8, value: 2 }, { index: 10, value: 2 }],
      "27-14": [{ index: 15, value: 2 }],
      "27-28": [{ index: 16, value: 2 }],
      "27-30": [{ index: 0, value: 2 }],
      "27-32": [{ index: 10, value: 2 }],
      "27-33": [{ index: 0, value: 2 }],
      "28-11": [{ index: 10, value: 2 }],
      "28-16": [{ index: 16, value: 2 }],
      "28-17": [{ index: 10, value: 2 }],
      "28-29": [{ index: 10, value: 2 }],
      "29-0": [{ index: 5, value: 2 }],
      "29-1": [{ index: 0, value: 2 }],
      "29-13": [{ index: 15, value: 2 }],
      "29-15": [{ index: 0, value: 2 }],
      "30-4": [{ index: 1, value: 2 }],
      "30-11": [{ index: 5, value: 2 }],
      "30-15": [{ index: 15, value: 2 }],
      "30-16": [{ index: 10, value: 2 }],
      "31-12": [{ index: 15, value: 2 }],
      "32-14": [{ index: 15, value: 2 }],
      "33-0": [{ index: 10, value: 2 }],
      "33-7": [{ index: 5, value: 2 }],
      "33-8": [{ index: 0, value: 2 }],
      "33-13": [{ index: 0, value: 2 }],
      "34-4": [{ index: 5, value: 2 }],
      "34-9": [{ index: 10, value: 2 }],
      "34-10": [{ index: 1, value: 2 }],
      "34-14": [{ index: 5, value: 2 }],
      "35-0": [{ index: 11, value: 2 }],
      "35-1": [{ index: 5, value: 2 }],
      "35-6": [{ index: 11, value: 2 }],
      "35-7": [{ index: 6, value: 1 }, { index: 0, value: 2 }, { index: 3, value: 2 }, { index: 5, value: 2 }],
      "35-12": [{ index: 0, value: 2 }],
      "36-3": [{ index: 16, value: 1 }, { index: 10, value: 2 }, { index: 13, value: 2 }, { index: 15, value: 2 }],
      "37-0": [{ index: 15, value: 2 }],
      "37-1": [{ index: 5, value: 2 }],
      "37-7": [{ index: 0, value: 2 }],
      "38-3": [{ index: 10, value: 2 }],
      "38-4": [{ index: 0, value: 2 }],
    },
    10: {
      "0-16": [{ index: 40, value: 2 }],
      "0-19": [{ index: 50, value: 1 }],
      "1-0": [{ index: 25, value: 1 }, { index: 14, value: 1 }],
      "2-19": [{ index: 22, value: 1 }, { index: 0, value: 2 }, { index: 3, value: 2 }],
      "4-0": [{ index: 15, value: 2 }],
      "4-1": [{ index: 0, value: 2 }],
      "5-3": [{ index: 50, value: 1 }],
      "5-17": [{ index: 30, value: 2 }],
      "5-19": [{ index: 71, value: 1 }],
      "6-6": [{ index: 0, value: 2 }],
      "6-9": [{ index: 0, value: 1 }],
      "6-11": [{ index: 21, value: 2 }],
      "6-12": [{ index: 0, value: 2 }],
      "6-14": [{ index: 0, value: 1 }],
      "6-16": [{ index: 0, value: 2 }],
      "7-4": [{ index: 20, value: 1 }],
      "7-5": [{ index: 0, value: 1 }],
      "7-6": [{ index: 10, value: 1 }],
      "7-19": [{ index: 30, value: 2 }, { index: 31, value: 2 }, { index: 40, value: 2 }, { index: 14, value: 2 }, { index: 23, value: 2 }],
      "10-18": [{ index: 81, value: 2 }],
      "10-19": [{ index: 70, value: 1 }, { index: 66, value: 2 }, { index: 52, value: 2 }, { index: 56, value: 1 }],
      "11-16": [{ index: 53, value: 2 }, { index: 40, value: 2 }, { index: 50, value: 1 }],
      "11-17": [{ index: 6, value: 2 }, { index: 50, value: 2 }, { index: 10, value: 2 }],
      "11-18": [{ index: 30, value: 2 }, { index: 40, value: 2 }, { index: 23, value: 2 }, { index: 50, value: 1 }, { index: 45, value: 2 }, { index: 82, value: 2 }, { index: 26, value: 2 }, { index: 33, value: 2 }, { index: 84, value: 2 }, { index: 73, value: 2 }, { index: 76, value: 2 }],
      "11-19": [{ index: 66, value: 2 }, { index: 53, value: 2 }, { index: 76, value: 2 }, { index: 63, value: 1 }, { index: 20, value: 1 }, { index: 13, value: 1 }, { index: 0, value: 2 }, { index: 50, value: 2 }, { index: 70, value: 1 }, { index: 6, value: 1 }],
      "12-14": [{ index: 40, value: 2 }],
      "12-15": [{ index: 22, value: 2 }, { index: 10, value: 2 }, { index: 40, value: 1 }],
      "12-16": [{ index: 55, value: 1 }, { index: 42, value: 2 }],
      "12-17": [{ index: 66, value: 2 }, { index: 86, value: 2 }, { index: 67, value: 2 }, { index: 31, value: 1 }, { index: 23, value: 2 }, { index: 24, value: 1 }, { index: 10, value: 2 }, { index: 11, value: 2 }, { index: 77, value: 1 }, { index: 61, value: 2 }, { index: 30, value: 2 }, { index: 16, value: 2 }, { index: 80, value: 2 }, { index: 63, value: 2 }],
      "12-18": [{ index: 44, value: 1 }, { index: 30, value: 2 }, { index: 31, value: 2 }, { index: 62, value: 2 }, { index: 50, value: 2 }],
      "12-19": [{ index: 10, value: 2 }, { index: 3, value: 2 }],
      "13-1": [{ index: 50, value: 2 }],
      "13-7": [{ index: 73, value: 2 }],
      "13-8": [{ index: 41, value: 2 }],
      "13-14": [{ index: 70, value: 2 }, { index: 25, value: 1 }, { index: 12, value: 2 }, { index: 72, value: 2 }, { index: 16, value: 1 }, { index: 1, value: 2 }, { index: 30, value: 1 }, { index: 3, value: 2 }, { index: 5, value: 2 }, { index: 74, value: 2 }, { index: 81, value: 2 }],
      "13-15": [{ index: 56, value: 2 }, { index: 43, value: 2 }, { index: 53, value: 1 }, { index: 46, value: 1 }, { index: 30, value: 2 }],
      "13-16": [{ index: 22, value: 1 }, { index: 0, value: 2 }, { index: 3, value: 2 }, { index: 20, value: 2 }, { index: 4, value: 2 }, { index: 10, value: 2 }],
      "14-1": [{ index: 20, value: 2 }],
      "14-3": [{ index: 82, value: 2 }],
      "14-5": [{ index: 25, value: 2 }],
      "14-6": [{ index: 6, value: 1 }],
      "14-7": [{ index: 51, value: 2 }],
      "14-8": [{ index: 31, value: 2 }],
      "15-0": [{ index: 62, value: 2 }],
      "15-1": [{ index: 33, value: 2 }],
      "15-3": [{ index: 70, value: 2 }],
      "15-5": [{ index: 14, value: 2 }],
      "15-6": [{ index: 83, value: 1 }, { index: 71, value: 2 }, { index: 0, value: 2 }],
      "15-7": [{ index: 44, value: 2 }, { index: 32, value: 2 }, { index: 35, value: 2 }],
      "15-8": [{ index: 20, value: 2 }],
      "16-0": [{ index: 60, value: 2 }],
      "16-1": [{ index: 34, value: 2 }],
      "16-2": [{ index: 0, value: 2 }, { index: 1, value: 2 }, { index: 10, value: 2 }, { index: 11, value: 2 }, { index: 17, value: 2 }, { index: 4, value: 2 }, { index: 7, value: 1 }],
      "16-3": [{ index: 75, value: 1 }, { index: 62, value: 2 }],
      "16-4": [{ index: 1, value: 2 }, { index: 50, value: 2 }],
      "16-5": [{ index: 87, value: 2 }, { index: 16, value: 2 }, { index: 4, value: 2 }, { index: 6, value: 2 }],
      "16-6": [{ index: 65, value: 1 }, { index: 52, value: 2 }],
      "16-7": [{ index: 36, value: 2 }, { index: 20, value: 2 }, { index: 23, value: 2 }, { index: 30, value: 2 }, { index: 33, value: 1 }],
      "17-0": [{ index: 74, value: 1 }, { index: 61, value: 2 }],
      "17-1": [{ index: 34, value: 2 }],
      "17-2": [{ index: 26, value: 2 }, { index: 13, value: 1 }, { index: 0, value: 2 }, { index: 20, value: 1 }, { index: 6, value: 1 }],
      "17-3": [{ index: 75, value: 1 }, { index: 62, value: 2 }, { index: 51, value: 2 }, { index: 53, value: 2 }, { index: 56, value: 2 }],
      "17-4": [{ index: 35, value: 1 }, { index: 22, value: 2 }],
      "17-5": [{ index: 1, value: 2 }],
      "18-0": [{ index: 85, value: 2 }, { index: 72, value: 2 }, { index: 82, value: 1 }, { index: 75, value: 1 }, { index: 60, value: 2 }],
      "18-1": [{ index: 41, value: 2 }, { index: 35, value: 2 }, { index: 24, value: 2 }, { index: 26, value: 2 }],
      "18-2": [{ index: 2, value: 2 }],
      "18-4": [{ index: 0, value: 2 }, { index: 3, value: 2 }, { index: 6, value: 2 }],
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
