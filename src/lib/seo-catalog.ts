import { murals } from "@/lib/murals";
import { puzzles, type Puzzle } from "@/lib/puzzles";

export type CatalogItem = {
  path: string;
  ru: string;
  en: string;
  meta: string;
};

/** Плоские данные для посадочных страниц: без решений и картинок. */
export function puzzleCatalog(filter?: (puzzle: Puzzle) => boolean): CatalogItem[] {
  return puzzles
    .filter((puzzle) => (filter ? filter(puzzle) : true))
    .map((puzzle) => ({
      path: `/puzzle/${puzzle.id}/`,
      ru: puzzle.ru,
      en: puzzle.en,
      meta: `${puzzle.size}×${puzzle.size}`,
    }));
}

export function muralCatalog(
  filter?: (mural: (typeof murals)[number]) => boolean,
): CatalogItem[] {
  return murals
    .filter((mural) => (filter ? filter(mural) : true))
    .map((mural) => ({
      path: `/mural/${mural.id}/`,
      ru: mural.ru,
      en: mural.en,
      meta: `${mural.width}×${mural.height}`,
    }));
}
