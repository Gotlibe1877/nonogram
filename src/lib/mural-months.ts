import type { Mural } from "@/lib/murals";

export type MuralMonthGroup = {
  release: string;
  murals: Mural[];
};

/** Группы по месяцу публикации, новые сверху. */
export function groupMuralsByRelease(items: Mural[]): MuralMonthGroup[] {
  const groups = new Map<string, Mural[]>();

  for (const mural of items) {
    const current = groups.get(mural.release);
    if (current) current.push(mural);
    else groups.set(mural.release, [mural]);
  }

  return [...groups.entries()]
    .sort(([left], [right]) => right.localeCompare(left))
    .map(([release, murals]) => ({ release, murals }));
}

/** «Декабрь 2026» / “December 2026” без зависимости от часового пояса. */
export function formatRelease(release: string, locale: "ru" | "en"): string {
  const [year, month] = release.split("-").map(Number);
  const date = new Date(year, month - 1, 1);
  const name = new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
    month: "long",
  }).format(date);

  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}
