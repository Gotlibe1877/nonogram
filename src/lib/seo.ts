import { withBase } from "@/lib/basePath";

export const SITE_URL = "https://gotlibe1877.github.io";

export function absoluteUrl(path: string) {
  return `${SITE_URL}${withBase(path)}`;
}
