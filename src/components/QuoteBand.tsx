"use client";

import { useI18n } from "@/lib/i18n";

export function QuoteBand() {
  const { t } = useI18n();

  return (
    <section className="quote-band">
      <div className="wrap quote">
        <span className="seal quote__seal" aria-hidden="true">
          墨
        </span>
        <p className="quote__text">{t("quote")}</p>
        <span className="quote__vertical" aria-hidden="true">
          余白もまた絵なり
        </span>
      </div>
    </section>
  );
}
