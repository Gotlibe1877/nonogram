"use client";

import { Crumbs, type Crumb } from "@/components/Crumbs";
import { FaqBlock } from "@/components/JsonLd";
import { withBase } from "@/lib/basePath";
import { useI18n } from "@/lib/i18n";
import type { CatalogItem } from "@/lib/seo-catalog";
import { seoContent, type SeoLandingKey, type SeoPageContent } from "@/lib/seo-content";

const labels = {
  ru: {
    catalog: "Коллекция",
    puzzles: "Головоломки",
    murals: "Картины",
    play: "Играть",
    how: "Как играть",
    home: "Главная",
    hub: "Японские кроссворды",
  },
  en: {
    catalog: "Collection",
    puzzles: "Puzzles",
    murals: "Murals",
    play: "Play",
    how: "How to play",
    home: "Home",
    hub: "Japanese crosswords",
  },
} as const;

export type CatalogGroup = {
  kind: "puzzles" | "murals";
  items: CatalogItem[];
};

export function SeoLanding({
  page,
  catalog,
  groups,
  isHub = false,
}: {
  page: SeoLandingKey;
  catalog?: CatalogItem[];
  groups?: CatalogGroup[];
  isHub?: boolean;
}) {
  const { locale } = useI18n();
  const copy: SeoPageContent = seoContent[locale][page];
  const text = labels[locale];
  const crumbs: Crumb[] = [
    { name: text.home, path: "/" },
    ...(isHub
      ? [{ name: text.hub }]
      : [{ name: text.hub, path: "/yaponskie-krossvordy/" }, { name: copy.title }]),
  ];

  return (
    <section className="section wrap seo-page">
      <Crumbs items={crumbs} />

      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{copy.eyebrow}</span>
          </p>
          <h1 className="section__title">{copy.title}</h1>
          <p className="section__lead">{copy.lead}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          組
        </span>
      </div>

      <div className="seo-page__body">
        {copy.intro.map((paragraph) => (
          <p key={paragraph.slice(0, 24)}>{paragraph}</p>
        ))}

        {(groups && groups.length > 0) || (catalog && catalog.length > 0) ? (
          <section className="seo-catalog">
            <h2 className="section__title">{text.catalog}</h2>
            {groups && groups.length > 0
              ? groups.map((group) => (
                  <div key={group.kind} className="seo-catalog__group">
                    <h3>{text[group.kind]}</h3>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item.path}>
                          <a href={withBase(item.path)}>
                            <span>{locale === "ru" ? item.ru : item.en}</span>
                            <small>{item.meta}</small>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              : (
                  <ul>
                    {(catalog ?? []).map((item) => (
                      <li key={item.path}>
                        <a href={withBase(item.path)}>
                          <span>{locale === "ru" ? item.ru : item.en}</span>
                          <small>{item.meta}</small>
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
            <div className="seo-page__actions">
              <a className="btn btn--shu" href={withBase("/#puzzles")}>
                {text.play}
              </a>
              <a className="btn btn--ghost" href={withBase("/#how")}>
                {text.how}
              </a>
            </div>
          </section>
        ) : null}

        {copy.sections.map((section) => (
          <section key={section.title} className="seo-page__section">
            <h2>{section.title}</h2>
            <p>{section.text}</p>
            {section.list ? (
              <ul>
                {section.list.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {copy.links && copy.links.length > 0 ? (
          <ul className="seo-page__links">
            {copy.links.map((link) => (
              <li key={link.path}>
                <a href={withBase(link.path)}>{link.label}</a>
              </li>
            ))}
          </ul>
        ) : null}

        <FaqBlock title={copy.faqTitle} items={copy.faq} />
      </div>
    </section>
  );
}
