import { withBase } from "@/lib/basePath";

// Адрес сайта задаётся при сборке: GitHub Pages по умолчанию, свой домен на VPS.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gotlibe1877.github.io"
).replace(/\/+$/, "");

export function absoluteUrl(path: string) {
  return `${SITE_URL}${withBase(path)}`;
}
