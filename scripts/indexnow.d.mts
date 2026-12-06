export const HOST: string;
export const KEY: string;
export const ENDPOINT: string;

export function collectUrls(sitemap: string, host?: string): string[];

export function buildPayload(
  urls: string[],
  options?: { host?: string; key?: string },
): { host: string; key: string; keyLocation: string; urlList: string[] };

export function submit(
  urls: string[],
  options?: { host?: string; key?: string },
): Promise<{ status: number; payload: ReturnType<typeof buildPayload> }>;
