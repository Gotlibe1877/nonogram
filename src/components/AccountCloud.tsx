"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiEnabled,
  clearCloudAuth,
  login,
  readCloudAuth,
  register,
  requestEmailVerification,
  requestPasswordReset,
  saveCloudAuth,
  type CloudAuth,
} from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { syncCloud } from "@/lib/sync";

type Mode = "login" | "register" | "reset";

export function AccountCloud({ onSynced }: { onSynced: () => void }) {
  const { t } = useI18n();
  const [auth, setAuth] = useState<CloudAuth | null>(null);
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autoSynced = useRef(false);

  useEffect(() => {
    if (!apiEnabled) return;
    setAuth(readCloudAuth());
  }, []);

  const sync = useCallback(
    async (current: CloudAuth) => {
      setBusy(true);
      setError(null);
      try {
        await syncCloud(current, window.localStorage);
        onSynced();
        setMessage(t("account.cloud.synced") as string);
      } catch {
        setError(t("account.cloud.error") as string);
      } finally {
        setBusy(false);
      }
    },
    [onSynced, t],
  );

  useEffect(() => {
    if (!auth || autoSynced.current) return;
    autoSynced.current = true;
    void sync(auth);
  }, [auth, sync]);

  if (!apiEnabled) return null;

  const submit = async () => {
    const normalized = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) {
      setError(t("account.cloud.emailError") as string);
      return;
    }

    if (mode === "reset") {
      setBusy(true);
      setError(null);
      setMessage(null);
      try {
        await requestPasswordReset(normalized);
        setMessage(t("account.cloud.resetSent") as string);
      } catch {
        setError(t("account.cloud.resetError") as string);
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 8) {
      setError(t("account.cloud.passwordError") as string);
      return;
    }

    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const current =
        mode === "login"
          ? await login(normalized, password)
          : await register(normalized, password);
      saveCloudAuth(current);
      autoSynced.current = true;
      setAuth(current);
      setPassword("");

      if (mode === "register") {
        // PocketBase сам письмо не отправляет: просим подтверждение явно.
        await requestEmailVerification(normalized).catch(() => {});
      }

      await sync(current);

      if (mode === "register") {
        setMessage(t("account.cloud.verifySent") as string);
      }
    } catch {
      setError(t("account.cloud.authError") as string);
      setBusy(false);
    }
  };

  const leave = () => {
    clearCloudAuth();
    setAuth(null);
    autoSynced.current = false;
    setMessage(null);
    setError(null);
  };

  return (
    <section className="account-card account-cloud">
      <div className="account-cloud__head">
        <div>
          <h2>{t("account.cloud")}</h2>
          <p className="account-card__lead">{t("account.cloud.lead")}</p>
        </div>
        {auth ? <span className="account-cloud__email">{auth.record.email}</span> : null}
      </div>

      {auth ? (
        <div className="account-cloud__actions">
          <button
            type="button"
            className="btn btn--shu"
            disabled={busy}
            onClick={() => void sync(auth)}
          >
            {busy ? t("account.cloud.syncing") : t("account.cloud.sync")}
          </button>
          <button type="button" className="btn btn--ghost" onClick={leave}>
            {t("account.cloud.logout")}
          </button>
        </div>
      ) : (
        <div className="account-cloud__form">
          {mode === "reset" ? (
            <p className="account-card__lead">{t("account.cloud.resetLead")}</p>
          ) : (
            <div className="account-cloud__modes" role="group" aria-label={t("account.cloud") as string}>
              <button
                type="button"
                className={mode === "login" ? "is-active" : undefined}
                onClick={() => setMode("login")}
              >
                {t("account.cloud.login")}
              </button>
              <button
                type="button"
                className={mode === "register" ? "is-active" : undefined}
                onClick={() => setMode("register")}
              >
                {t("account.cloud.register")}
              </button>
            </div>
          )}
          <label>
            <span>{t("account.cloud.email")}</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          {mode === "reset" ? null : (
            <label>
              <span>{t("account.cloud.password")}</span>
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}
          <button type="button" className="btn btn--shu" disabled={busy} onClick={() => void submit()}>
            {busy
              ? t("account.cloud.syncing")
              : mode === "reset"
                ? t("account.cloud.resetAction")
                : t(mode === "login" ? "account.cloud.loginAction" : "account.cloud.registerAction")}
          </button>
          {mode === "login" ? (
            <button
              type="button"
              className="account-cloud__link"
              onClick={() => {
                setMode("reset");
                setError(null);
                setMessage(null);
              }}
            >
              {t("account.cloud.forgot")}
            </button>
          ) : null}
          {mode === "reset" ? (
            <button
              type="button"
              className="account-cloud__link"
              onClick={() => {
                setMode("login");
                setError(null);
                setMessage(null);
              }}
            >
              {t("account.cloud.backToLogin")}
            </button>
          ) : null}
        </div>
      )}

      {message ? <p className="account-cloud__status">{message}</p> : null}
      {error ? (
        <p className="account-cloud__status is-error" role="status">
          {error}
        </p>
      ) : null}
    </section>
  );
}
