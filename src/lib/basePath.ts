/**
 * Префикс для GitHub Pages: проект живёт по адресу /<repo>/.
 * Локально и на корневом домене переменная пустая.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function withBase(path: string) {
  if (!path.startsWith("/") || !BASE_PATH) return path;
  return `${BASE_PATH}${path}`;
}
