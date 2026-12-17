"use client";

import { DonateButton } from "@/components/DonateButton";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();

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
          <a href={withBase("/about/")}>{t("nav.about")}</a>
          <a href={withBase("/yaponskie-krossvordy/")}>
            {t("footer.crosswords")}
          </a>
          <a
            href="https://vk.ru/nonogramka"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("footer.vk")}
          </a>
          <a
            href="https://max.ru/join/XqWmFuLMR3NxL1A4InKSkf7joKPzPWMF0O9QEnrdHA8"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("footer.max")}
          </a>
          <a
            href="https://ok.ru/group/70000063321007"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("footer.ok")}
          </a>
          <a href={withBase("/privacy/")}>{t("footer.privacy")}</a>
          <DonateButton variant="footer" />
          <a href={withBase("/")}>{t("footer.top")}</a>
        </div>
      </div>

      <div className="wrap site-footer__bottom">
        <span>{t("footer.copy")}</span>
        <span className="site-footer__domain">nonogramka.ru</span>
        <span className="kanji" aria-hidden="true">
          墨と紙
        </span>
      </div>
    </footer>
  );
}
