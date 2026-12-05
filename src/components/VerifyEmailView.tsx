"use client";

import { useEffect, useRef, useState } from "react";
import { DocumentTitle } from "@/components/DocumentTitle";
import { apiEnabled, confirmEmailVerification } from "@/lib/api";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";

type Status = "checking" | "done" | "error" | "noToken";

export function VerifyEmailView() {
  const { t } = useI18n();
  const [status, setStatus] = useState<Status>("checking");
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const token = new URLSearchParams(window.location.search).get("token") ?? "";

    if (!token) {
      setStatus("noToken");
      return;
    }
    if (!apiEnabled) {
      setStatus("error");
      return;
    }

    confirmEmailVerification(token)
      .then(() => setStatus("done"))
      .catch(() => setStatus("error"));
  }, []);

  const message =
    status === "done"
      ? t("verify.success")
      : status === "noToken"
        ? t("verify.noToken")
        : status === "error"
          ? t("verify.error")
          : t("verify.checking");

  return (
    <section className="section wrap privacy">
      <DocumentTitle
        ru="Подтверждение email — Нонограм"
        en="Email verification — Nonogram"
      />

      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("verify.eyebrow")}</span>
          </p>
          <h1 className="section__title">{t("verify.title")}</h1>
          <p className="section__lead">{t("verify.lead")}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          証
        </span>
      </div>

      <div className="account-card account-cloud">
        <p
          className={
            status === "error" || status === "noToken"
              ? "account-cloud__status is-error"
              : "account-cloud__status"
          }
          role="status"
        >
          {message}
        </p>
        <div className="account-cloud__actions">
          <a className="btn btn--shu" href={withBase("/account/")}>
            {t("verify.toAccount")}
          </a>
        </div>
      </div>
    </section>
  );
}
