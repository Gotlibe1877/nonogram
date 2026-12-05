"use client";

import { useEffect, useState } from "react";
import { DocumentTitle } from "@/components/DocumentTitle";
import { confirmPasswordReset } from "@/lib/api";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";

type Status = "idle" | "busy" | "done";

export function ResetPasswordView() {
  const { t } = useI18n();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get("token") ?? "");
  }, []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      setError(t("reset.noToken") as string);
      return;
    }
    if (password.length < 8) {
      setError(t("reset.tooShort") as string);
      return;
    }
    if (password !== confirm) {
      setError(t("reset.mismatch") as string);
      return;
    }

    setStatus("busy");
    setError(null);

    try {
      await confirmPasswordReset(token, password, confirm);
      setStatus("done");
      setPassword("");
      setConfirm("");
    } catch {
      setStatus("idle");
      setError(t("reset.error") as string);
    }
  };

  return (
    <section className="section wrap privacy">
      <DocumentTitle ru="Новый пароль — Нонограм" en="New password — Nonogram" />

      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("reset.eyebrow")}</span>
          </p>
          <h1 className="section__title">{t("reset.title")}</h1>
          <p className="section__lead">{t("reset.lead")}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          鍵
        </span>
      </div>

      <div className="account-card account-cloud">
        {status === "done" ? (
          <>
            <p className="account-cloud__status">{t("reset.success")}</p>
            <div className="account-cloud__actions">
              <a className="btn btn--shu" href={withBase("/account/")}>
                {t("reset.toAccount")}
              </a>
            </div>
          </>
        ) : (
          <form className="account-cloud__form" onSubmit={submit}>
            <label>
              <span>{t("reset.password")}</span>
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            <label>
              <span>{t("reset.confirm")}</span>
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
              />
            </label>
            <button
              type="submit"
              className="btn btn--shu"
              disabled={status === "busy"}
            >
              {status === "busy" ? t("reset.saving") : t("reset.submit")}
            </button>
          </form>
        )}

        {error ? (
          <p className="account-cloud__status is-error" role="status">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}
