"use client";

import { useAbout } from "@/components/AboutProvider";
import { DonateButton } from "@/components/DonateButton";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  const { openAbout } = useAbout();

  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <div className="site-footer__brand">
          <a className="brand" href={withBase("/")}>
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
          <a href={withBase("/#puzzles")}>{t("nav.puzzles")}</a>
          <a href={withBase("/#how")}>{t("nav.how")}</a>
        </div>

        <div className="site-footer__col">
          <h4>{t("footer.more")}</h4>
          <a href={withBase("/account/")}>{t("nav.account")}</a>
          <button type="button" onClick={openAbout}>
            {t("nav.about")}
          </button>
          <a href={withBase("/yaponskie-krossvordy/")}>
            {t("footer.crosswords")}
          </a>
          <a href={withBase("/privacy/")}>{t("footer.privacy")}</a>
          <DonateButton variant="footer" />
          <a href={withBase("/")}>{t("footer.top")}</a>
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
