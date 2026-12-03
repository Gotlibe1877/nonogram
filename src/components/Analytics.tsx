"use client";

import Script from "next/script";

const code = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE;

/**
 * Cookie-less аналитика GoatCounter. Включается только если задан
 * NEXT_PUBLIC_GOATCOUNTER_CODE (поддомен сайта в GoatCounter).
 */
export function Analytics() {
  if (!code) return null;

  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter={`https://${code}.goatcounter.com/count`}
      strategy="afterInteractive"
    />
  );
}
