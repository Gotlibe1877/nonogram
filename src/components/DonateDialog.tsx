"use client";

import { useEffect, useRef, useState } from "react";
import { withBase } from "@/lib/basePath";
import {
  DONATE_URL,
  SBP_PROVIDERS,
  sbpEnabled,
} from "@/lib/donate";
import { useI18n, type MessageKey } from "@/lib/i18n";

type Tab = "card" | "sbp";

type GoatCounter = {
  count: (data: { path: string; title?: string; event?: boolean }) => void;
};

function trackDonate(path: string) {
  const counter = (window as Window & { goatcounter?: GoatCounter })
    .goatcounter;
  counter?.count({ path, title: "Donate", event: true });
}

export function DonateDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const initial: Tab = DONATE_URL ? "card" : "sbp";
  const [tab, setTab] = useState<Tab>(initial);
  const [provider, setProvider] = useState(SBP_PROVIDERS[0]?.id ?? "sber");
  const current =
    SBP_PROVIDERS.find((item) => item.id === provider) ?? SBP_PROVIDERS[0];
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    setTab(initial);
    setProvider(SBP_PROVIDERS[0]?.id ?? "sber");
    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      triggerRef.current?.focus();
    };
  }, [open, onClose, initial]);

  if (!open) return null;
  if (!DONATE_URL && !sbpEnabled) return null;

  const select = (value: Tab) => {
    setTab(value);
    trackDonate(value === "card" ? "donate/card" : "donate/sbp");
  };

  return (
    <div
      className="win about-overlay donate-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donate-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="win__card about__card donate__card">
        <button
          ref={closeRef}
          type="button"
          className="win__close"
          aria-label={t("donate.close") as string}
          onClick={onClose}
        >
          ×
        </button>

        <span className="win__seal about__seal donate__seal kanji" aria-hidden="true">
          援
        </span>
        <h2 id="donate-title">{t("donate.dialogTitle")}</h2>
        <p className="donate__lead">{t("donate.dialogLead")}</p>

        <div
          className="donate-tabs"
          role="tablist"
          aria-label={t("donate.dialogTitle") as string}
        >
          {DONATE_URL ? (
            <button
              type="button"
              role="tab"
              id="donate-tab-card"
              aria-selected={tab === "card"}
              aria-controls="donate-panel-card"
              className={tab === "card" ? "is-active" : undefined}
              onClick={() => select("card")}
            >
              {t("donate.cardTab")}
            </button>
          ) : null}
          {sbpEnabled ? (
            <button
              type="button"
              role="tab"
              id="donate-tab-sbp"
              aria-selected={tab === "sbp"}
              aria-controls="donate-panel-sbp"
              className={tab === "sbp" ? "is-active" : undefined}
              onClick={() => select("sbp")}
            >
              {t("donate.sbpTab")}
            </button>
          ) : null}
        </div>

        {tab === "card" && DONATE_URL ? (
          <div
            className="donate-panel"
            role="tabpanel"
            id="donate-panel-card"
            aria-labelledby="donate-tab-card"
          >
            <p>{t("donate.cardLead")}</p>
            <a
              className="btn btn--shu donate-pay"
              href={DONATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDonate("donate/card")}
            >
              {t("donate.cardAction")}
            </a>
          </div>
        ) : null}

        {tab === "sbp" && sbpEnabled && current ? (
          <div
            className="donate-panel donate-panel--sbp"
            role="tabpanel"
            id="donate-panel-sbp"
            aria-labelledby="donate-tab-sbp"
          >
            <p>{t("donate.sbpLead")}</p>
            {SBP_PROVIDERS.length > 1 ? (
              <div
                className="donate-banks"
                role="group"
                aria-label={t("donate.sbpTab") as string}
              >
                {SBP_PROVIDERS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={item.id === current.id ? "is-active" : undefined}
                    aria-pressed={item.id === current.id}
                    onClick={() => {
                      setProvider(item.id);
                      trackDonate(`donate/sbp/${item.id}`);
                    }}
                  >
                    {t(item.bankKey as MessageKey)}
                  </button>
                ))}
              </div>
            ) : null}
            <img
              className="donate-qr"
              src={withBase(current.qr)}
              alt={`${t("donate.sbpAlt")} — ${t(current.bankKey as MessageKey)}`}
              width={240}
              height={240}
            />
            <ol className="donate-steps">
              <li>{t("donate.sbpStep1")}</li>
              <li>{t("donate.sbpStep2")}</li>
              <li>{t("donate.sbpStep3")}</li>
            </ol>
            <a
              className="btn btn--ghost donate-sbp-open"
              href={current.appUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackDonate(`donate/sbp/${current.id}`)}
            >
              {t(current.openKey as MessageKey)}
            </a>
          </div>
        ) : null}

        <p className="donate__note">{t("donate.note")}</p>
      </div>
    </div>
  );
}
