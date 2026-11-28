"use client";

import { useAbout } from "@/components/AboutProvider";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  const { openAbout } = useAbout();

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <div className="site-footer__brand">
          <a className="brand" href="/">
            <span className="brand__seal kanji" aria-hidden="true">
              乃
            </span>
            <span className="brand__text">
              <span className="brand__name">{t("brand")}</span>
            </span>
          </a>
          <p>{t("footer.about")}</p>
        </div>

        <div className="site-footer__col">
          <h4>{t("footer.play")}</h4>
          <a href="/#puzzles">{t("nav.puzzles")}</a>
          <a href="/#how">{t("nav.how")}</a>
        </div>

        <div className="site-footer__col">
          <h4>{t("footer.more")}</h4>
          <button type="button" onClick={openAbout}>
            {t("nav.about")}
          </button>
          <a href="/">{t("footer.top")}</a>
        </div>
      </div>

      <div className="wrap site-footer__bottom">
        <span>{t("footer.copy")}</span>
        <span className="kanji" aria-hidden="true">
          墨と紙
        </span>
      </div>
    </footer>
  );
}
