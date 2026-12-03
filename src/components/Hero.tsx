"use client";

import { useI18n } from "@/lib/i18n";
import { withBase } from "@/lib/basePath";

export function Hero() {
  const { t } = useI18n();

  return (
    <section className="hero wrap">
      <div className="hero__copy">
        <p className="eyebrow">
          <span className="eyebrow__rule" aria-hidden="true"></span>
          <span>{t("hero.eyebrow")}</span>
          <span className="kanji" aria-hidden="true">
            乃組
          </span>
        </p>

        <h1 className="hero__title">
          {t("hero.title1")}
          <br />
          {t("hero.title2a")}
          <em>{t("hero.title2b")}</em>
        </h1>

        <p className="hero__lead">{t("hero.lead")}</p>

        <div className="hero__actions">
          <a className="btn btn--shu" href={withBase("/puzzle/crane/")}>
            <span>{t("hero.cta")}</span>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
          <a className="btn btn--ghost" href="#how">
            {t("hero.cta2")}
          </a>
        </div>

        <dl className="stats">
          <div>
            <dd>6</dd>
            <dt>{t("stats.art")}</dt>
          </div>
          <div>
            <dd>8–12</dd>
            <dt>{t("stats.size")}</dt>
          </div>
          <div>
            <dd>3</dd>
            <dt>{t("stats.level")}</dt>
          </div>
        </dl>
      </div>

      <div className="hero__art">
        <figure className="painting">
          <div className="painting__rod" aria-hidden="true"></div>
          <div className="painting__body">
            <picture>
              <source
                type="image/webp"
                srcSet={[
                  `${withBase("/images/hero-japan-480.webp")} 480w`,
                  `${withBase("/images/hero-japan-768.webp")} 768w`,
                  `${withBase("/images/hero-japan-960.webp")} 960w`,
                  `${withBase("/images/hero-japan-1152.webp")} 1152w`,
                ].join(", ")}
                sizes="(max-width: 720px) 92vw, 46vw"
              />
              <img
                src={withBase("/images/hero-japan.jpg")}
                srcSet={`${withBase("/images/hero-japan-sm.jpg")} 900w, ${withBase("/images/hero-japan.jpg")} 1536w`}
                sizes="(max-width: 720px) 92vw, 46vw"
                width="1536"
                height="1536"
                alt={t("painting.alt") as string}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            </picture>
            <figcaption className="painting__caption">
              <span>春の庭 · {t("painting.caption")}</span>
              <span>{t("painting.medium")}</span>
            </figcaption>
            <span className="painting__seal kanji" aria-hidden="true">
              桜
            </span>
          </div>
          <div className="painting__rod" aria-hidden="true"></div>
        </figure>
      </div>
    </section>
  );
}
