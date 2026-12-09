"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  apiEnabled,
  clearCloudAuth,
  deleteAccount,
  fetchCloudProgress,
  login,
  readCloudAuth,
  register,
  requestEmailVerification,
  requestPasswordReset,
  saveCloudAuth,
  touchAccount,
  type CloudAuth,
} from "@/lib/api";
import { resetProgress } from "@/lib/account";
import { trackGoal } from "@/lib/analytics";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";
import { syncCloud } from "@/lib/sync";

type Mode = "login" | "register" | "reset";

export function AccountCloud({ onSynced }: { onSynced: () => void }) {
  const { t } = useI18n();
  const [auth, setAuth] = useState<CloudAuth | null>(null);
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLocal, setDeleteLocal] = useState(false);
  const autoSynced = useRef(false);

  useEffect(() => {
    if (!apiEnabled) return;
    setAuth(readCloudAuth());
  }, []);

  const sync = useCallback(
    async (current: CloudAuth, manual = false) => {
      setBusy(true);
      setError(null);
      try {
        await syncCloud(current, window.localStorage);
        onSynced();
        setMessage(t("account.cloud.synced") as string);
        if (manual) trackGoal("sync");
        // Тихая отметка активности для удаления заброшенных аккаунтов.
        void touchAccount(current).catch(() => {});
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

    if (mode === "register" && !consent) {
      setError(t("account.cloud.consentError") as string);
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
      trackGoal(mode === "register" ? "signup" : "login");
      autoSynced.current = true;
      setAuth(current);
      setPassword("");
      setConsent(false);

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

  const exportCloud = async (current: CloudAuth) => {
    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      const record = await fetchCloudProgress(current);
      if (!record) {
        setMessage(t("account.cloud.exportEmpty") as string);
        return;
      }

      const blob = new Blob([JSON.stringify(record.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `nonogram-cloud-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setMessage(t("account.cloud.exportDone") as string);
    } catch {
      setError(t("account.cloud.exportError") as string);
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    clearCloudAuth();
    setAuth(null);
    autoSynced.current = false;
    setMessage(null);
    setError(null);
    setDeleteOpen(false);
    setDeletePassword("");
    setDeleteLocal(false);
  };

  const removeAccount = async () => {
    if (!auth) return;

    if (!deletePassword) {
      setError(t("account.cloud.deleteWrongPassword") as string);
      return;
    }

    setBusy(true);
    setError(null);
    setMessage(null);

    try {
      await deleteAccount(auth, deletePassword);
      if (deleteLocal) resetProgress(window.localStorage);
      autoSynced.current = false;
      setAuth(null);
      setDeleteOpen(false);
      setDeletePassword("");
      setDeleteLocal(false);
      setMessage(t("account.cloud.deleteDone") as string);
      onSynced();
    } catch (reason) {
      const invalidPassword =
        reason instanceof Error && reason.message === "invalid-password";
      setError(
        t(
          invalidPassword
            ? "account.cloud.deleteWrongPassword"
            : "account.cloud.deleteError",
        ) as string,
      );
    } finally {
      setBusy(false);
    }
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
        <>
          <div className="account-cloud__actions">
            <button
              type="button"
              className="btn btn--shu"
              disabled={busy}
              onClick={() => void sync(auth, true)}
            >
              {busy ? t("account.cloud.syncing") : t("account.cloud.sync")}
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              disabled={busy}
              onClick={() => void exportCloud(auth)}
            >
              {t("account.cloud.export")}
            </button>
            <button type="button" className="btn btn--ghost" onClick={leave}>
              {t("account.cloud.logout")}
            </button>
            <button
              type="button"
              className="account-cloud__link is-danger"
              onClick={() => {
                setDeleteOpen((open) => !open);
                setDeletePassword("");
                setDeleteLocal(false);
                setError(null);
                setMessage(null);
              }}
            >
              {t("account.cloud.delete")}
            </button>
          </div>

          {deleteOpen ? (
            <form
              className="account-cloud__form account-cloud__delete"
              onSubmit={(event) => {
                event.preventDefault();
                void removeAccount();
              }}
            >
              <p className="account-card__lead">{t("account.cloud.deleteLead")}</p>
              <label>
                <span>{t("account.cloud.deletePassword")}</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={deletePassword}
                  onChange={(event) => setDeletePassword(event.target.value)}
                />
              </label>
              <label className="account-cloud__consent">
                <input
                  type="checkbox"
                  checked={deleteLocal}
                  onChange={(event) => setDeleteLocal(event.target.checked)}
                />
                <span>{t("account.cloud.deleteLocal")}</span>
              </label>
              <div className="account-cloud__actions">
                <button type="submit" className="btn btn--danger" disabled={busy}>
                  {t("account.cloud.deleteAction")}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    setDeleteOpen(false);
                    setDeletePassword("");
                    setDeleteLocal(false);
                    setError(null);
                  }}
                >
                  {t("account.cloud.deleteCancel")}
                </button>
              </div>
            </form>
          ) : null}
        </>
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
          {mode === "register" ? (
            <label className="account-cloud__consent">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                {t("account.cloud.consent")}{" "}
                <a href={withBase("/privacy/")} target="_blank" rel="noreferrer">
                  {t("account.cloud.policy")}
                </a>
                .
              </span>
            </label>
          ) : null}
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
