"use client";

import { useCallback, useEffect, useRef } from "react";
import Script from "next/script";
import { detectDeviceClass } from "@/lib/device";

const code = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE;

type GoatCounter = {
  count: (data: { path: string; title?: string; event?: boolean }) => void;
};

/**
 * Cookie-less аналитика GoatCounter. Включается только если задан
 * NEXT_PUBLIC_GOATCOUNTER_CODE (поддомен сайта в GoatCounter).
 * Дополнительно отправляет событие device/phone|tablet|desktop.
 */
export function Analytics() {
  const sent = useRef(false);

  const sendDevice = useCallback(() => {
    if (sent.current) return;

    const counter = (window as Window & { goatcounter?: GoatCounter })
      .goatcounter;
    if (!counter) return;

    sent.current = true;
    counter.count({
      path: `device/${detectDeviceClass()}`,
      title: "Device",
      event: true,
    });
  }, []);

  useEffect(() => {
    if (!code) return;
    const timer = window.setTimeout(sendDevice, 1500);
    return () => window.clearTimeout(timer);
  }, [sendDevice]);

  if (!code) return null;

  return (
    <Script
      src="https://gc.zgo.at/count.js"
      data-goatcounter={`https://${code}.goatcounter.com/count`}
      strategy="afterInteractive"
      onLoad={sendDevice}
    />
  );
}
