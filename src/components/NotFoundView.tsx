"use client";

import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";

export function NotFoundView() {
  const { t } = useI18n();

  return (
    <section className="wrap not-found">
      <p className="eyebrow">
        <span className="eyebrow__rule" aria-hidden="true"></span>
        {t("notFound.eyebrow")}
      </p>
      <span className="not-found__seal kanji" aria-hidden="true">
        無
      </span>
      <h1 className="not-found__title">{t("notFound.title")}</h1>
      <p className="not-found__lead">{t("notFound.lead")}</p>
      <a className="btn btn--shu" href={withBase("/")}>
        {t("notFound.back")}
      </a>
    </section>
  );
}
