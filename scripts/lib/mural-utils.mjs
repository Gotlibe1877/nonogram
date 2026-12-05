/** Вырезает квадратный сектор из строк картины. */
export function crop(rows, size, row, col) {
  return rows
    .slice(row * size, row * size + size)
    .map((line) => line.slice(col * size, col * size + size));
}

/** Классификация результата solve(). */
export function classifySolution(result) {
  if (result.capped) return "unknown";
  if (result.count === 0) return "unsolvable";
  if (result.count === 1) return "unique";
  return "ambiguous";
}
