"use client";

import { useEffect, useState } from "react";
import { useAbout } from "@/components/AboutProvider";
import { DonateButton } from "@/components/DonateButton";
import { AVATAR_EVENT, avatarSrc, readAvatar } from "@/lib/avatars";
import { withBase } from "@/lib/basePath";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggle } = useTheme();
  const { openAbout } = useAbout();
  const [avatar, setAvatar] = useState<string | null>(null);

  const text = (key: MessageKey) => t(key) as string;

  useEffect(() => {
    const sync = () => {
      try {
        setAvatar(readAvatar(window.localStorage));
      } catch {
        setAvatar(null);
      }
    };

    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(AVATAR_EVENT, sync);

    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(AVATAR_EVENT, sync);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <a className="brand" href={withBase("/")} aria-label={text("brand")}>
          <span className="brand__seal kanji" aria-hidden="true">
            乃
          </span>
          <span className="brand__text">
            <span className="brand__name">{t("brand")}</span>
            <span className="brand__kana">{t("brand.kana")}</span>
          </span>
        </a>

        <nav className="nav" aria-label={text("nav.label")}>
          <a href={withBase("/#puzzles")}>{t("nav.puzzles")}</a>
          <a href={withBase("/#how")}>{t("nav.how")}</a>
          <button type="button" onClick={openAbout}>
            {t("nav.about")}
          </button>
        </nav>

        <div className="header-actions">
          <div className="lang" role="group" aria-label={text("lang.label")}>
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

          <button
            type="button"
            className="icon-btn theme-btn"
            onClick={toggle}
            aria-label={text(theme === "dark" ? "theme.toLight" : "theme.toDark")}
          >
            <svg
              className="moon"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
            <svg
              className="sun"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          </button>

          <DonateButton variant="header" />

          <a
            className="icon-btn account-link"
            href={withBase("/account/")}
            aria-label={text("account.title")}
          >
            {avatar && avatarSrc(avatar) ? (
              <img
                className="account-link__avatar"
                src={withBase(avatarSrc(avatar)!)}
                alt=""
              />
            ) : (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="3.4" />
                <path d="M5.2 20c.7-3.6 3.3-5.7 6.8-5.7s6.1 2.1 6.8 5.7" />
              </svg>
            )}
            <span className="account-link__label">{t("account.title")}</span>
          </a>
        </div>
      </div>
    </header>
  );
}
