"use client";

import { FaqBlock } from "@/components/JsonLd";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";
import { seoContent } from "@/lib/seo-content";

export function HomeSeo() {
  const { locale } = useI18n();
  const copy = seoContent[locale].home;

  return (
    <section className="section wrap seo-page seo-page--home">
      <div className="seo-page__body">
        <h2 className="section__title">{copy.introTitle}</h2>
        {copy.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}
        <p className="seo-page__more">
          <a href={withBase("/yaponskie-krossvordy/")}>
            {locale === "ru"
              ? "Правила, форматы и вся коллекция"
              : "Rules, formats and the whole collection"}
          </a>
        </p>
        <FaqBlock title={copy.faqTitle} items={copy.faq} />
      </div>
    </section>
  );
}
