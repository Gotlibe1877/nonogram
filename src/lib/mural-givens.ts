export type MuralGiven = {
  index: number;
  value: 1 | 2;
};

/**
 * Фиксы в игре отключены (решение 03.12.2026, вариант A).
 * Данные ниже остаются резервом: при включении фиксы снова
 * блокируют клетки и обводятся золотом.
 */
export const MURAL_GIVENS_ENABLED = false;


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
      "0-4": [{ index: 12, value: 2 }],
      "3-10": [{ index: 10, value: 1 }],
      "4-1": [{ index: 0, value: 1 }],
      "4-8": [{ index: 2, value: 2 }],
      "4-10": [{ index: 15, value: 1 }],
      "4-11": [{ index: 0, value: 1 }],
      "5-5": [{ index: 0, value: 2 }],
      "5-6": [{ index: 0, value: 1 }],
      "5-9": [{ index: 0, value: 2 }],
      "6-10": [{ index: 0, value: 1 }],
      "6-11": [{ index: 12, value: 2 }],
      "7-12": [{ index: 0, value: 2 }],
      "8-11": [{ index: 0, value: 1 }],
      "10-4": [{ index: 0, value: 1 }],
      "10-6": [{ index: 2, value: 2 }],
      "10-10": [{ index: 0, value: 2 }],
      "10-11": [{ index: 0, value: 1 }],
      "11-4": [{ index: 2, value: 1 }],
      "11-6": [{ index: 0, value: 2 }],
      "11-9": [{ index: 0, value: 2 }],
      "11-10": [{ index: 0, value: 1 }],
      "12-12": [{ index: 0, value: 2 }],
      "12-18": [{ index: 0, value: 1 }],
      "12-22": [{ index: 0, value: 2 }],
      "13-16": [{ index: 0, value: 1 }],
      "13-17": [{ index: 2, value: 1 }],
      "13-18": [{ index: 0, value: 2 }],
      "13-19": [{ index: 0, value: 1 }],
      "14-5": [{ index: 0, value: 2 }],
      "14-11": [{ index: 0, value: 1 }],
    },
    10: {
      "1-5": [{ index: 70, value: 1 }],
      "3-6": [{ index: 50, value: 2 }],
      "4-5": [{ index: 5, value: 1 }],
      "5-0": [{ index: 15, value: 1 }],
      "5-7": [{ index: 64, value: 1 }],
      "6-6": [{ index: 0, value: 2 }],
      "6-8": [{ index: 57, value: 1 }, { index: 30, value: 1 }],
      "6-11": [{ index: 0, value: 2 }],
    },
  },
  wave: {
    5: {
      "0-3": [{ index: 10, value: 1 }],
      "0-5": [{ index: 11, value: 1 }],
      "1-0": [{ index: 12, value: 2 }],
      "1-1": [{ index: 0, value: 2 }],
      "2-0": [{ index: 0, value: 2 }],
      "7-2": [{ index: 17, value: 2 }],
    },
    10: {
      "0-0": [{ index: 45, value: 2 }, { index: 32, value: 2 }, { index: 34, value: 2 }, { index: 37, value: 2 }],
      "0-2": [{ index: 26, value: 1 }],
      "1-0": [{ index: 0, value: 2 }],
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
      "1-3": [{ index: 1, value: 2 }],
      "2-18": [{ index: 0, value: 1 }],
      "7-11": [{ index: 0, value: 2 }],
      "8-9": [{ index: 0, value: 1 }],
      "9-6": [{ index: 0, value: 2 }],
      "9-7": [{ index: 0, value: 2 }],
      "12-3": [{ index: 0, value: 1 }],
      "17-9": [{ index: 0, value: 1 }],
      "17-19": [{ index: 0, value: 1 }],
    },
    10: {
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
  geisha: {
    5: {
      "1-4": [{ index: 0, value: 1 }],
      "4-2": [{ index: 0, value: 1 }],
      "4-16": [{ index: 0, value: 2 }],
      "4-17": [{ index: 3, value: 2 }],
      "5-12": [{ index: 0, value: 2 }],
      "5-16": [{ index: 7, value: 1 }],
      "5-17": [{ index: 5, value: 2 }],
      "5-23": [{ index: 0, value: 1 }],
      "7-0": [{ index: 10, value: 2 }],
      "7-25": [{ index: 0, value: 1 }],
      "8-26": [{ index: 17, value: 2 }, { index: 0, value: 2 }, { index: 1, value: 2 }, { index: 2, value: 2 }],
      "10-19": [{ index: 10, value: 1 }],
      "11-20": [{ index: 0, value: 1 }],
      "12-21": [{ index: 18, value: 2 }, { index: 7, value: 1 }, { index: 0, value: 2 }, { index: 15, value: 1 }],
      "14-8": [{ index: 0, value: 2 }],
      "15-14": [{ index: 1, value: 2 }],
      "15-20": [{ index: 12, value: 2 }],
      "15-21": [{ index: 0, value: 2 }],
      "16-19": [{ index: 7, value: 2 }],
      "17-8": [{ index: 10, value: 2 }],
      "17-12": [{ index: 5, value: 2 }, { index: 6, value: 2 }, { index: 10, value: 2 }],
      "18-16": [{ index: 17, value: 2 }],
      "18-17": [{ index: 0, value: 2 }],
      "18-23": [{ index: 5, value: 1 }],
      "19-14": [{ index: 0, value: 1 }],
      "19-16": [{ index: 0, value: 2 }],
      "19-31": [{ index: 15, value: 2 }],
      "20-14": [{ index: 3, value: 1 }],
      "20-15": [{ index: 0, value: 2 }],
      "20-29": [{ index: 17, value: 2 }],
      "20-34": [{ index: 0, value: 1 }],
      "21-14": [{ index: 1, value: 2 }, { index: 10, value: 2 }],
      "22-31": [{ index: 8, value: 1 }, { index: 0, value: 1 }],
      "24-19": [{ index: 13, value: 2 }, { index: 6, value: 1 }, { index: 0, value: 1 }],
      "24-20": [{ index: 10, value: 2 }],
      "24-32": [{ index: 15, value: 2 }],
      "24-34": [{ index: 0, value: 2 }],
      "25-1": [{ index: 0, value: 1 }],
      "26-33": [{ index: 3, value: 2 }],
      "27-2": [{ index: 0, value: 1 }],
      "27-25": [{ index: 0, value: 1 }],
      "28-17": [{ index: 11, value: 2 }],
      "30-37": [{ index: 0, value: 2 }],
      "31-13": [{ index: 18, value: 2 }],
      "31-14": [{ index: 6, value: 2 }, { index: 11, value: 1 }, { index: 0, value: 2 }, { index: 17, value: 2 }, { index: 2, value: 2 }],
      "31-18": [{ index: 13, value: 2 }],
      "31-36": [{ index: 0, value: 2 }],
      "32-9": [{ index: 1, value: 1 }],
      "32-10": [{ index: 10, value: 1 }],
      "32-12": [{ index: 17, value: 2 }, { index: 11, value: 2 }, { index: 12, value: 2 }, { index: 13, value: 2 }, { index: 16, value: 2 }],
      "32-13": [{ index: 6, value: 2 }, { index: 10, value: 2 }, { index: 17, value: 1 }, { index: 11, value: 2 }, { index: 0, value: 2 }, { index: 1, value: 2 }, { index: 8, value: 2 }, { index: 2, value: 1 }],
      "32-14": [{ index: 10, value: 2 }, { index: 7, value: 2 }, { index: 3, value: 2 }, { index: 0, value: 1 }],
      "32-18": [{ index: 0, value: 2 }],
      "33-7": [{ index: 10, value: 1 }],
      "33-12": [{ index: 2, value: 2 }, { index: 13, value: 2 }, { index: 7, value: 1 }],
      "33-13": [{ index: 1, value: 2 }],
      "33-38": [{ index: 0, value: 1 }],
      "34-7": [{ index: 1, value: 1 }],
      "34-9": [{ index: 18, value: 2 }, { index: 10, value: 2 }, { index: 15, value: 2 }],
      "34-10": [{ index: 7, value: 1 }, { index: 0, value: 2 }],
      "34-11": [{ index: 2, value: 1 }],
      "34-12": [{ index: 15, value: 1 }],
      "34-19": [{ index: 11, value: 1 }],
      "34-21": [{ index: 18, value: 1 }, { index: 0, value: 1 }],
      "34-31": [{ index: 0, value: 1 }],
      "35-7": [{ index: 18, value: 2 }],
      "35-9": [{ index: 0, value: 1 }],
      "35-28": [{ index: 0, value: 1 }],
      "36-6": [{ index: 16, value: 2 }],
      "36-7": [{ index: 10, value: 1 }],
      "36-8": [{ index: 10, value: 2 }, { index: 6, value: 2 }, { index: 2, value: 2 }, { index: 0, value: 1 }],
      "36-9": [{ index: 1, value: 1 }],
      "36-28": [{ index: 7, value: 2 }],
      "37-6": [{ index: 0, value: 2 }],
      "39-24": [{ index: 0, value: 2 }],
    },
    10: {
      "0-1": [{ index: 61, value: 2 }],
      "0-2": [{ index: 40, value: 2 }, { index: 50, value: 1 }, { index: 41, value: 1 }],
      "2-1": [{ index: 0, value: 1 }],
      "2-8": [{ index: 65, value: 2 }, { index: 41, value: 2 }, { index: 8, value: 2 }, { index: 0, value: 2 }, { index: 40, value: 1 }, { index: 1, value: 1 }],
      "3-0": [{ index: 70, value: 2 }],
      "3-13": [{ index: 60, value: 1 }],
      "5-10": [{ index: 50, value: 1 }],
      "6-9": [{ index: 1, value: 1 }],
      "6-10": [{ index: 15, value: 2 }, { index: 46, value: 1 }, { index: 7, value: 2 }],
      "7-10": [{ index: 77, value: 2 }, { index: 53, value: 2 }, { index: 35, value: 2 }, { index: 14, value: 2 }, { index: 24, value: 2 }, { index: 56, value: 1 }, { index: 2, value: 2 }, { index: 5, value: 2 }, { index: 73, value: 2 }, { index: 62, value: 2 }, { index: 72, value: 2 }],
      "8-4": [{ index: 70, value: 2 }],
      "8-6": [{ index: 70, value: 2 }],
      "9-8": [{ index: 24, value: 2 }, { index: 50, value: 2 }, { index: 25, value: 1 }, { index: 2, value: 2 }, { index: 14, value: 2 }, { index: 32, value: 2 }],
      "10-7": [{ index: 51, value: 2 }, { index: 70, value: 2 }],
      "10-16": [{ index: 14, value: 2 }, { index: 2, value: 2 }],
      "10-17": [{ index: 0, value: 1 }],
      "11-15": [{ index: 18, value: 1 }],
      "12-9": [{ index: 28, value: 2 }, { index: 16, value: 1 }],
      "12-16": [{ index: 72, value: 2 }, { index: 30, value: 2 }],
      "12-17": [{ index: 0, value: 2 }],
      "14-2": [{ index: 8, value: 1 }],
      "14-6": [{ index: 50, value: 2 }],
      "15-6": [{ index: 88, value: 2 }, { index: 0, value: 1 }],
      "15-7": [{ index: 61, value: 2 }, { index: 70, value: 2 }, { index: 82, value: 2 }],
      "16-3": [{ index: 74, value: 1 }],
      "16-4": [{ index: 6, value: 1 }],
      "16-5": [{ index: 42, value: 1 }],
      "16-6": [{ index: 65, value: 2 }, { index: 66, value: 1 }, { index: 62, value: 1 }, { index: 34, value: 2 }, { index: 77, value: 2 }, { index: 22, value: 2 }, { index: 36, value: 1 }, { index: 20, value: 2 }, { index: 41, value: 1 }, { index: 30, value: 2 }, { index: 32, value: 2 }, { index: 44, value: 2 }, { index: 28, value: 1 }, { index: 13, value: 2 }, { index: 14, value: 2 }, { index: 15, value: 1 }, { index: 0, value: 2 }, { index: 10, value: 2 }, { index: 70, value: 1 }, { index: 12, value: 2 }, { index: 74, value: 1 }, { index: 17, value: 2 }, { index: 1, value: 2 }, { index: 2, value: 2 }, { index: 3, value: 2 }, { index: 21, value: 2 }, { index: 4, value: 2 }, { index: 11, value: 2 }],
      "16-7": [{ index: 20, value: 2 }, { index: 12, value: 2 }, { index: 3, value: 2 }, { index: 0, value: 1 }],
      "17-3": [{ index: 88, value: 2 }, { index: 6, value: 1 }],
      "17-4": [{ index: 73, value: 1 }, { index: 42, value: 2 }, { index: 34, value: 1 }, { index: 20, value: 2 }, { index: 40, value: 1 }, { index: 22, value: 2 }, { index: 67, value: 1 }, { index: 24, value: 2 }, { index: 28, value: 1 }],
      "17-5": [{ index: 7, value: 1 }],
      "17-6": [{ index: 41, value: 1 }],
      "17-10": [{ index: 17, value: 1 }],
      "17-14": [{ index: 50, value: 1 }],
      "18-3": [{ index: 50, value: 2 }, { index: 31, value: 2 }, { index: 43, value: 2 }],
      "18-4": [{ index: 20, value: 2 }, { index: 11, value: 2 }, { index: 6, value: 1 }, { index: 2, value: 2 }, { index: 0, value: 1 }],
      "18-14": [{ index: 47, value: 1 }],
      "19-16": [{ index: 84, value: 1 }],
    },
  },
  bouquet: {
    5: {
      "2-31": [{ index: 0, value: 2 }],
      "2-32": [{ index: 0, value: 1 }],
      "4-13": [{ index: 1, value: 2 }],
      "5-8": [{ index: 5, value: 1 }],
      "5-13": [{ index: 0, value: 1 }],
      "6-9": [{ index: 0, value: 2 }],
      "6-13": [{ index: 1, value: 1 }],
      "7-13": [{ index: 0, value: 1 }],
      "7-16": [{ index: 0, value: 1 }],
      "7-25": [{ index: 1, value: 2 }],
      "8-31": [{ index: 0, value: 2 }],
      "9-17": [{ index: 0, value: 1 }],
      "9-24": [{ index: 0, value: 2 }],
      "10-13": [{ index: 0, value: 2 }],
      "12-31": [{ index: 2, value: 2 }],
      "13-9": [{ index: 0, value: 2 }],
      "14-1": [{ index: 0, value: 1 }],
      "14-14": [{ index: 0, value: 2 }],
      "14-17": [{ index: 0, value: 1 }],
      "14-28": [{ index: 0, value: 1 }],
      "15-13": [{ index: 1, value: 2 }],
      "15-15": [{ index: 1, value: 2 }],
      "15-26": [{ index: 0, value: 1 }],
      "15-37": [{ index: 0, value: 2 }],
      "16-2": [{ index: 0, value: 1 }],
      "17-13": [{ index: 0, value: 1 }],
      "18-4": [{ index: 5, value: 2 }],
      "18-31": [{ index: 0, value: 2 }],
      "19-13": [{ index: 5, value: 2 }],
      "20-13": [{ index: 0, value: 1 }],
      "23-33": [{ index: 0, value: 2 }],
      "25-22": [{ index: 5, value: 2 }],
      "25-30": [{ index: 0, value: 2 }],
      "26-10": [{ index: 0, value: 2 }],
      "33-17": [{ index: 0, value: 2 }],
    },
    10: {
      "2-4": [{ index: 60, value: 1 }],
      "3-6": [{ index: 6, value: 1 }],
      "7-14": [{ index: 0, value: 1 }],
      "10-6": [{ index: 3, value: 1 }],
      "12-5": [{ index: 0, value: 1 }],
      "12-6": [{ index: 60, value: 2 }],
      "12-11": [{ index: 60, value: 2 }],
      "12-16": [{ index: 0, value: 2 }],
    },
  },
  dog: {
    5: {
      "0-11": [{ index: 5, value: 1 }],
      "1-4": [{ index: 15, value: 2 }],
      "3-16": [{ index: 11, value: 1 }],
      "6-0": [{ index: 0, value: 1 }],
      "11-7": [{ index: 10, value: 1 }],
      "11-12": [{ index: 12, value: 1 }, { index: 5, value: 2 }, { index: 15, value: 2 }, { index: 7, value: 2 }],
      "12-5": [{ index: 0, value: 2 }],
      "14-3": [{ index: 0, value: 2 }],
      "14-15": [{ index: 0, value: 1 }],
      "15-14": [{ index: 0, value: 1 }],
      "16-14": [{ index: 1, value: 1 }],
      "17-14": [{ index: 2, value: 1 }],
    },
    10: {
      "1-8": [{ index: 71, value: 1 }],
      "4-3": [{ index: 2, value: 2 }],
      "5-3": [{ index: 75, value: 1 }, { index: 63, value: 1 }, { index: 0, value: 2 }, { index: 6, value: 2 }],
      "5-6": [{ index: 72, value: 1 }, { index: 60, value: 2 }, { index: 80, value: 2 }, { index: 62, value: 2 }],
    },
  },
  cat: {
    5: {
      "2-16": [{ index: 0, value: 2 }],
      "5-3": [{ index: 15, value: 2 }],
      "5-16": [{ index: 15, value: 1 }],
      "7-6": [{ index: 0, value: 1 }],
      "7-13": [{ index: 0, value: 2 }],
      "9-4": [{ index: 0, value: 2 }],
      "9-7": [{ index: 5, value: 1 }],
      "9-12": [{ index: 5, value: 2 }],
      "9-15": [{ index: 5, value: 1 }],
      "10-4": [{ index: 0, value: 1 }],
      "11-4": [{ index: 2, value: 1 }],
      "11-5": [{ index: 10, value: 1 }],
      "11-14": [{ index: 10, value: 2 }],
      "11-15": [{ index: 0, value: 2 }],
      "15-9": [{ index: 0, value: 2 }],
      "15-10": [{ index: 0, value: 1 }],
      "19-3": [{ index: 0, value: 2 }],
      "19-4": [{ index: 0, value: 1 }],
      "19-6": [{ index: 3, value: 1 }],
      "19-15": [{ index: 0, value: 2 }],
    },
    10: {
      "1-8": [{ index: 0, value: 2 }],
      "2-5": [{ index: 5, value: 2 }],
      "6-3": [{ index: 74, value: 1 }],
      "6-6": [{ index: 71, value: 2 }],
    },
  },
  portrait: {
    5: {
      "2-9": [{ index: 0, value: 1 }],
      "2-12": [{ index: 0, value: 1 }],
      "2-16": [{ index: 0, value: 2 }],
      "2-26": [{ index: 0, value: 2 }],
      "3-9": [{ index: 0, value: 2 }],
      "5-7": [{ index: 0, value: 1 }],
      "7-12": [{ index: 0, value: 2 }],
      "10-5": [{ index: 0, value: 1 }],
      "13-21": [{ index: 1, value: 1 }],
      "15-8": [{ index: 13, value: 1 }],
      "15-35": [{ index: 0, value: 2 }, { index: 5, value: 2 }, { index: 1, value: 1 }],
      "16-9": [{ index: 0, value: 1 }],
      "16-23": [{ index: 0, value: 1 }],
      "17-25": [{ index: 0, value: 1 }],
      "18-14": [{ index: 0, value: 2 }],
      "19-25": [{ index: 0, value: 2 }],
      "20-15": [{ index: 0, value: 2 }],
      "20-32": [{ index: 0, value: 1 }],
      "21-14": [{ index: 0, value: 2 }],
      "21-32": [{ index: 0, value: 2 }],
      "22-9": [{ index: 0, value: 1 }],
      "23-9": [{ index: 0, value: 2 }],
      "24-1": [{ index: 0, value: 1 }],
      "24-12": [{ index: 0, value: 1 }],
      "25-27": [{ index: 1, value: 2 }],
      "26-7": [{ index: 10, value: 2 }],
    },
    10: {
      "2-13": [{ index: 4, value: 1 }],
      "3-6": [{ index: 50, value: 2 }, { index: 53, value: 1 }],
      "5-17": [{ index: 20, value: 2 }],
      "6-10": [{ index: 56, value: 1 }],
      "7-4": [{ index: 73, value: 1 }],
      "8-13": [{ index: 3, value: 1 }],
      "9-7": [{ index: 0, value: 2 }],
      "10-16": [{ index: 0, value: 1 }],
      "11-11": [{ index: 0, value: 1 }],
      "12-7": [{ index: 3, value: 2 }],
      "12-13": [{ index: 54, value: 2 }, { index: 56, value: 2 }],
      "14-13": [{ index: 0, value: 1 }],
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
  wave: [
    { index: 300, value: 2 }, // 6-0
    { index: 301, value: 2 }, // 6-1
    { index: 400, value: 2 }, // 8-0
    { index: 107, value: 2 }, // 2-7
    { index: 150, value: 2 }, // 3-0
    { index: 157, value: 2 }, // 3-7
  ],
  car: [
    { index: 1109, value: 1 }, // 6-89
  ],
  cat: [
    { index: 6761, value: 2 }, // 67-61
    { index: 6763, value: 2 }, // 67-63
    { index: 6961, value: 1 }, // 69-61
    { index: 6727, value: 2 }, // 67-27
    { index: 6729, value: 2 }, // 67-29
    { index: 6936, value: 2 }, // 69-36
    { index: 6734, value: 1 }, // 67-34
  ],
  dog: [
    { index: 5862, value: 1 }, // 58-62
    { index: 5735, value: 1 }, // 57-35
    { index: 5660, value: 2 }, // 56-60
    { index: 5633, value: 1 }, // 56-33
  ],
};

/**
 * Полная доска этих картин может иметь несколько решений: перебор всей
 * картины 130–200 упирается в лимит решателя, а фиксы потребовали бы
 * открыть слишком много клеток. Для них победа считается по подсказкам —
 * подходит любое корректное заполнение, а не только исходный рисунок.
 */
export const wholeAnySolutionMap: Record<string, true> = {
  bouquet: true,
  fuji: true,
  geisha: true,
  portrait: true,
  samurai: true,
  torii: true,
};

export function acceptsAnyWholeSolution(muralId: string): boolean {
  return wholeAnySolutionMap[muralId] === true;
}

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

/** Фиксы для игры: пусто, пока фиксы отключены. */
export function gameSectorGivens(
  muralId: string,
  sectorSize: number,
  row: number,
  col: number,
): MuralGiven[] {
  return MURAL_GIVENS_ENABLED
    ? sectorGivens(muralId, sectorSize, row, col)
    : [];
}

/** Глобальные фиксы для игры: пусто, пока фиксы отключены. */
export function gameWholeGivens(muralId: string): MuralGiven[] {
  return MURAL_GIVENS_ENABLED ? wholeGivens(muralId) : [];
}
