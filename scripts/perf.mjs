import { chromium } from "playwright";

const url = process.argv[2] ?? "https://gotlibe1877.github.io/nonogram/";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const client = await page.context().newCDPSession(page);

await client.send("Network.enable");
await client.send("Network.emulateNetworkConditions", {
  offline: false,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
  latency: 150,
});
await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });

await page.addInitScript(() => {
  window.__perf = { lcp: 0, cls: 0, fcp: 0, element: null };
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__perf.lcp = entry.startTime;
      window.__perf.element = {
        tag: entry.element?.tagName,
        className: entry.element?.className,
      };
    }
  }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) window.__perf.cls += entry.value;
  }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.name === "first-contentful-paint") {
        window.__perf.fcp = entry.startTime;
      }
    }
  }).observe({ type: "paint", buffered: true });
});

await page.goto(url, { waitUntil: "load", timeout: 120_000 });
await page.waitForTimeout(2500);

const result = await page.evaluate(() => {
  const resources = performance.getEntriesByType("resource").map((entry) => ({
    name: entry.name,
    type: entry.initiatorType,
    transfer: entry.transferSize,
  }));
  const byType = {};
  for (const resource of resources) {
    byType[resource.type] =
      (byType[resource.type] ?? 0) + resource.transfer;
  }

  return {
    perf: window.__perf,
    totalKB: Math.round(
      resources.reduce((sum, resource) => sum + resource.transfer, 0) / 1024,
    ),
    byTypeKB: Object.fromEntries(
      Object.entries(byType).map(([type, bytes]) => [
        type,
        Math.round(bytes / 1024),
      ]),
    ),
    resources: resources
      .sort((a, b) => b.transfer - a.transfer)
      .slice(0, 8)
      .map((resource) => ({
        kb: Math.round(resource.transfer / 1024),
        type: resource.type,
        name: resource.name.split("/").pop(),
      })),
  };
});

console.log(JSON.stringify({ url, ...result }, null, 2));
await browser.close();
