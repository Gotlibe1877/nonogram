export const DEFAULT_TARGET: string;
export const DEFAULT_PREFIX: string;

export function stripBasePath(pathname: string, prefix?: string): string;

export function redirectHtml(options?: {
  target?: string;
  prefix?: string;
}): string;

export function writeRedirectSite(
  outDir: string,
  options?: { target?: string; prefix?: string },
): Promise<{ outDir: string; files: string[] }>;
