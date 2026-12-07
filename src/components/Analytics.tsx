"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { withBase } from "@/lib/basePath";
import { detectDeviceClass } from "@/lib/device";
import { useI18n } from "@/lib/i18n";
import {
  readConsent,
  saveConsent,
  type AnalyticsConsent,
} from "@/lib/analytics";

const metricaId = process.env.NEXT_PUBLIC_METRICA_ID;
const goatCode = process.env.NEXT_PUBLIC_GOATCOUNTER_CODE;

type GoatCounter = {
  count: (data: { path: string; title?: string; event?: boolean }) => void;
};

type Metrica = (...args: unknown[]) => void;

function metrica(): Metrica | undefined {
  return (window as Window & { ym?: Metrica }).ym;
}

/**
 * Аналитика.
 *
 * Яндекс.Метрика включается только после согласия на cookies и только если задан
 * NEXT_PUBLIC_METRICA_ID. Без идентификатора работает cookie-less GoatCounter
 * (если задан NEXT_PUBLIC_GOATCOUNTER_CODE).
 */
export function Analytics() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [consent, setConsent] = useState<AnalyticsConsent>(null);
  const [ready, setReady] = useState(false);
  const firstHit = useRef(true);
  const deviceSent = useRef(false);

  useEffect(() => {
    setConsent(readConsent(window.localStorage));
    setReady(true);
  }, []);

  const decide = (value: "yes" | "no") => {
    saveConsent(window.localStorage, value);
    setConsent(value);
  };

  useEffect(() => {
    if (!metricaId || consent !== "yes") return;
    if (firstHit.current) {
      firstHit.current = false;
      return;
    }
    metrica()?.(Number(metricaId), "hit", window.location.href);
  }, [pathname, consent]);

  const sendDevice = useCallback(() => {
    if (deviceSent.current) return;

    const counter = (window as Window & { goatcounter?: GoatCounter })
      .goatcounter;
    if (!counter) return;

    deviceSent.current = true;
    counter.count({
      path: `device/${detectDeviceClass()}`,
      title: "Device",
      event: true,
    });
  }, []);

  useEffect(() => {
    if (!goatCode || metricaId) return;
    const timer = window.setTimeout(sendDevice, 1500);
    return () => window.clearTimeout(timer);
  }, [sendDevice]);

  const metricaEnabled = Boolean(metricaId) && ready && consent === "yes";

  return (
    <>
      {metricaId && ready && consent === null ? (
        <div
          className="cookie-notice"
          role="dialog"
          aria-label={t("analytics.noticeTitle") as string}
        >
          <p>
            {t("analytics.notice")}{" "}
            <a href={withBase("/privacy/")}>{t("footer.privacy")}</a>
          </p>
          <div className="cookie-notice__actions">
            <button
              type="button"
              className="btn btn--shu"
              onClick={() => decide("yes")}
            >
              {t("analytics.accept")}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => decide("no")}
            >
              {t("analytics.decline")}
            </button>
          </div>
        </div>
      ) : null}

      {metricaEnabled ? (
        <Script id="yandex-metrica" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return}}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${metricaId},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`}
        </Script>
      ) : null}

      {!metricaId && goatCode ? (
        <Script
          src="https://gc.zgo.at/count.js"
          data-goatcounter={`https://${goatCode}.goatcounter.com/count`}
          strategy="afterInteractive"
          onLoad={sendDevice}
        />
      ) : null}
    </>
  );
}
