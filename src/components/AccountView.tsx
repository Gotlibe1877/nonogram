"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { AvatarPicker } from "@/components/AvatarPicker";
import { DocumentTitle } from "@/components/DocumentTitle";
import { withBase } from "@/lib/basePath";
import { AVATAR_EVENT, avatarSrc, saveAvatar } from "@/lib/avatars";
import {
  applyExport,
  buildExport,
  collectAccount,
  parseExport,
  resetProgress,
  type AccountExport,
  type AccountSummary,
  type InkProgress,
} from "@/lib/account";
import { formatTime } from "@/lib/game";
import { HINT_LIMIT } from "@/lib/hints";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

const diffKeys = {
  easy: "diff.easy",
  medium: "diff.medium",
  hard: "diff.hard",
} as const;

function percent(ink: InkProgress) {
  if (ink.total === 0) return 0;
  return Math.round((ink.done / ink.total) * 100);
}

export function AccountView() {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggle } = useTheme();
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [now, setNow] = useState(0);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  const [noticeError, setNoticeError] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [pendingImport, setPendingImport] =
    useState<AccountExport | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(() => {
    const stamp = Date.now();
    setNow(stamp);

    try {
      setSummary(collectAccount(window.localStorage, stamp));
    } catch {
      setSummary(collectAccount(null, stamp));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const timer = window.setInterval(refresh, 15_000);
    const onFocus = () => refresh();
    const onStorage = () => refresh();

    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
    };
  }, [refresh]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(null), 5_000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const hintTimer = (nextAt: number, available: number) => {
    if (available >= HINT_LIMIT) return null;
    return formatTime(Math.max(0, Math.ceil((nextAt - now) / 1_000)));
  };

  const handleExport = () => {
    try {
      const data = buildExport(window.localStorage, Date.now());
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `nonogram-progress-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setNotice("account.data.exported");
      setNoticeError(false);
    } catch {
      setNotice("account.storageError");
      setNoticeError(true);
    }
  };

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    try {
      const result = parseExport(await file.text());

      if (!result.ok) {
        setPendingImport(null);
        setNotice("account.data.error");
        setNoticeError(true);
        return;
      }

      setPendingImport(result.data);
      setNotice(null);
      setNoticeError(false);
    } catch {
      setPendingImport(null);
      setNotice("account.data.error");
      setNoticeError(true);
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;

    try {
      applyExport(window.localStorage, pendingImport);
      setPendingImport(null);
      window.dispatchEvent(new Event(AVATAR_EVENT));
      refresh();
      setNotice("account.data.importDone");
      setNoticeError(false);
    } catch {
      setNotice("account.storageError");
      setNoticeError(true);
    }
  };

  const chooseAvatar = (id: string | null) => {
    try {
      saveAvatar(window.localStorage, id);
      window.dispatchEvent(new Event(AVATAR_EVENT));
      setSummary((current) =>
        current === null ? current : { ...current, avatar: id },
      );
    } catch {
      setNotice("account.storageError");
      setNoticeError(true);
    }
  };

  const doReset = () => {
    try {
      resetProgress(window.localStorage);
      setConfirmReset(false);
      refresh();
      setNotice("account.resetDone");
      setNoticeError(false);
    } catch {
      setNotice("account.storageError");
      setNoticeError(true);
    }
  };

  return (
    <div className="wrap account">
      <DocumentTitle
        ru="Личный кабинет — Нонограм"
        en="Your account — Nonogram"
      />

      <div className="account__hero">
        {summary?.avatar && avatarSrc(summary.avatar) ? (
          <img
            className="account__avatar"
            src={withBase(avatarSrc(summary.avatar)!)}
            alt=""
          />
        ) : (
          <span className="seal account__seal kanji" aria-hidden="true">
            乃
          </span>
        )}
        <div className="account__intro">
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("account.eyebrow")}</span>
          </p>
          <h1>{t("account.title")}</h1>
          <p>{t("account.lead")}</p>
        </div>
        <span className="account__badge">{t("account.local")}</span>
      </div>

      {!summary ? (
        <p className="account-empty">{t("account.loading")}</p>
      ) : (
        <>
          <div className="account__stats">
            <div className="account-stat">
              <strong>
                {summary.totals.puzzlesSolved}/{summary.totals.puzzlesTotal}
              </strong>
              <span>{t("account.stat.puzzles")}</span>
            </div>
            <div className="account-stat">
              <strong>
                {summary.totals.sectorsSolved}/{summary.totals.sectorsTotal}
              </strong>
              <span>{t("account.stat.sectors")}</span>
            </div>
            <div className="account-stat">
              <strong>
                {summary.totals.muralsAssembled}/{summary.totals.muralsTotal}
              </strong>
              <span>{t("account.stat.murals")}</span>
            </div>
            <div className="account-stat">
              <strong>{summary.totals.hintsUsed}</strong>
              <span>{t("account.stat.hints")}</span>
            </div>
          </div>

          {notice ? (
            <p
              className={`account-notice${noticeError ? " is-error" : ""}`}
              role="status"
            >
              {t(notice)}
            </p>
          ) : null}

          <div className="account-grid">
            <div className="account-col">
              <section className="account-card">
                <h2>{t("account.progress")}</h2>
                <p className="account-card__lead">
                  {t("account.progress.lead")}
                </p>

                <h3 className="account-subtitle">{t("account.puzzles")}</h3>
                <ul className="account-list">
                  {summary.puzzles.map((item) => {
                    const puzzle = item.puzzle;
                    const name = locale === "ru" ? puzzle.ru : puzzle.en;
                    const status = item.solved
                      ? t("account.solved")
                      : item.started
                        ? t("account.inProgress")
                        : t("account.notStarted");
                    const statusClass = item.solved
                      ? "is-done"
                      : item.started
                        ? "is-progress"
                        : "";

                    return (
                      <li className="account-item" key={puzzle.id}>
                        <div className="account-item__main">
                          <strong>{name}</strong>
                          <span>
                            {puzzle.size}×{puzzle.size} ·{" "}
                            {t(diffKeys[puzzle.diff])}
                          </span>
                        </div>
                        <div className="account-item__meta">
                          <span
                            className={`account-status ${statusClass}`.trim()}
                          >
                            {status}
                          </span>
                          <span>
                            {t("account.best")}:{" "}
                            {item.best === null ? "—" : formatTime(item.best)}
                          </span>
                          <span>
                            {t("account.ink")}: {percent(item.ink)}%
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <h3 className="account-subtitle">{t("account.murals")}</h3>
                <ul className="account-list">
                  {summary.murals.map((item) => {
                    const mural = item.mural;
                    const name = locale === "ru" ? mural.ru : mural.en;

                    return (
                      <li className="account-item" key={mural.id}>
                        <div className="account-item__main">
                          <strong>{name}</strong>
                          <span>
                            {mural.size}×{mural.size}
                          </span>
                        </div>
                        <div className="account-item__meta">
                          <span
                            className={`account-status ${
                              item.assembled ? "is-done" : ""
                            }`.trim()}
                          >
                            {item.assembled
                              ? t("account.assembled")
                              : t("account.notAssembled")}
                          </span>
                          {item.modes.map((mode) => (
                            <span key={mode.size}>
                              {mode.size}×{mode.size}: {mode.solved}/
                              {mode.total}
                            </span>
                          ))}
                          <span>
                            {t("account.ink")}: {percent(item.ink)}%
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="account-card">
                <h2>{t("account.data")}</h2>
                <p className="account-card__lead">{t("account.data.lead")}</p>

                <div className="account-actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={handleExport}
                  >
                    {t("account.data.export")}
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => fileRef.current?.click()}
                  >
                    {t("account.data.import")}
                  </button>
                </div>

                <input
                  ref={fileRef}
                  type="file"
                  accept=".json,application/json"
                  className="account-file"
                  onChange={handleFile}
                  tabIndex={-1}
                  aria-hidden="true"
                />

                {pendingImport ? (
                  <div className="account-confirm">
                    <p>{t("account.data.importReady")}</p>
                    <div className="account-actions">
                      <button
                        type="button"
                        className="btn btn--shu"
                        onClick={confirmImport}
                      >
                        {t("account.data.importConfirm")}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => setPendingImport(null)}
                      >
                        {t("account.cancel")}
                      </button>
                    </div>
                  </div>
                ) : null}

                <p className="account-note">{t("account.data.note")}</p>
              </section>
            </div>

            <div className="account-col">
              <section className="account-card">
                <h2>{t("account.hints")}</h2>
                <p className="account-card__lead">{t("account.hints.lead")}</p>

                <ul className="account-list">
                  {summary.puzzles.map((item) => {
                    const puzzle = item.puzzle;
                    const name = locale === "ru" ? puzzle.ru : puzzle.en;
                    const timer = hintTimer(
                      item.hints.nextAt,
                      item.hints.available,
                    );

                    return (
                      <li className="account-item" key={puzzle.id}>
                        <div className="account-item__main">
                          <strong>{name}</strong>
                          <span>
                            {t("account.hints.used")}: {item.hints.used}
                          </span>
                        </div>
                        <div className="account-item__meta">
                          <span>
                            {t("account.hints.left")}: {item.hints.available} /{" "}
                            {HINT_LIMIT}
                          </span>
                          <span>
                            {timer === null ? (
                              t("account.hints.full")
                            ) : (
                              <>
                                {t("account.hints.next")}: {timer}
                              </>
                            )}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <h3 className="account-subtitle">{t("account.murals")}</h3>
                <ul className="account-list">
                  {summary.murals.map((item) => {
                    const mural = item.mural;
                    const name = locale === "ru" ? mural.ru : mural.en;
                    const timer = hintTimer(
                      item.hints.nextAt,
                      item.hints.available,
                    );

                    return (
                      <li className="account-item" key={mural.id}>
                        <div className="account-item__main">
                          <strong>{name}</strong>
                          <span>
                            {t("account.hints.used")}: {item.hints.used}
                          </span>
                        </div>
                        <div className="account-item__meta">
                          <span>
                            {t("account.hints.left")}: {item.hints.available} /{" "}
                            {HINT_LIMIT}
                          </span>
                          <span>
                            {timer === null ? (
                              t("account.hints.full")
                            ) : (
                              <>
                                {t("account.hints.next")}: {timer}
                              </>
                            )}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <p className="account-note">{t("account.hints.mural")}</p>
              </section>

              <section className="account-card">
                <h2>{t("account.avatar")}</h2>
                <p className="account-card__lead">
                  {t("account.avatar.lead")}
                </p>
                <AvatarPicker
                  selected={summary.avatar}
                  onSelect={chooseAvatar}
                />
              </section>

              <section className="account-card">
                <h2>{t("account.settings")}</h2>

                <div className="account-settings-row">
                  <span className="account-settings-label">
                    {t("account.settings.language")}
                  </span>
                  <div
                    className="lang"
                    role="group"
                    aria-label={t("lang.label") as string}
                  >
                    <button
                      type="button"
                      className={locale === "ru" ? "is-active" : undefined}
                      aria-pressed={locale === "ru"}
                      onClick={() => setLocale("ru")}
                    >
                      RU
                    </button>
                    <button
                      type="button"
                      className={locale === "en" ? "is-active" : undefined}
                      aria-pressed={locale === "en"}
                      onClick={() => setLocale("en")}
                    >
                      EN
                    </button>
                  </div>
                </div>

                <div className="account-settings-row">
                  <span className="account-settings-label">
                    {t("account.settings.theme")}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost account-btn-small"
                    onClick={toggle}
                  >
                    {theme === "dark"
                      ? t("account.settings.light")
                      : t("account.settings.dark")}
                  </button>
                </div>

                <div className="account-settings-row account-settings-row--stack">
                  <div>
                    <span className="account-settings-label">
                      {t("account.settings.reset")}
                    </span>
                    <p className="account-note">
                      {t("account.settings.resetText")}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn--ghost account-danger"
                    onClick={() => {
                      setConfirmReset(true);
                      setNotice(null);
                    }}
                  >
                    {t("account.settings.resetAction")}
                  </button>
                </div>

                {confirmReset ? (
                  <div className="account-confirm">
                    <p>{t("account.settings.confirm")}</p>
                    <div className="account-actions">
                      <button
                        type="button"
                        className="btn btn--shu"
                        onClick={doReset}
                      >
                        {t("account.settings.confirmYes")}
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => setConfirmReset(false)}
                      >
                        {t("account.cancel")}
                      </button>
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="account-card account-sync">
                <h2>
                  {t("account.sync")}{" "}
                  <span className="account-status">
                    {t("account.sync.soon")}
                  </span>
                </h2>
                <p className="account-card__lead">{t("account.sync.text")}</p>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
