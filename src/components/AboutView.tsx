"use client";

import { Crumbs } from "@/components/Crumbs";
import { DonateButton } from "@/components/DonateButton";
import { withBase } from "@/lib/basePath";
import { aboutContent } from "@/lib/about-content";
import { useI18n } from "@/lib/i18n";

export function AboutView() {
  const { locale } = useI18n();
  const copy = aboutContent[locale];

  return (
    <section className="section wrap about-page">
      <Crumbs
        items={[
          { name: locale === "ru" ? "Главная" : "Home", path: "/" },
          { name: copy.title },
        ]}
      />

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
          墨
        </span>
      </div>

      <div className="seo-page__body">
        {copy.sections.map((section) => (
          <section className="seo-page__section" key={section.title}>
            <h2>{section.title}</h2>
            <p>{section.text}</p>
          </section>
        ))}

        <p>{copy.donateNote}</p>

        <div className="seo-page__actions">
          <DonateButton variant="about" />
          <a className="btn btn--ghost" href={withBase(copy.privacyPath)}>
            {copy.privacyLabel}
          </a>
        </div>

        <p>
          <a href={`mailto:${copy.email}`}>{copy.email}</a>
          {" · "}
          <a
            href="https://vk.ru/nonogramka"
            target="_blank"
            rel="noopener noreferrer"
          >
            {locale === "ru" ? "Сообщество ВКонтакте" : "VK community"}
          </a>
          {" · "}
          <a
            href="https://max.ru/join/XqWmFuLMR3NxL1A4InKSkf7joKPzPWMF0O9QEnrdHA8"
            target="_blank"
            rel="noopener noreferrer"
          >
            {locale === "ru" ? "Канал в MAX" : "MAX channel"}
          </a>
          {" · "}
          <a
            href="https://ok.ru/group/70000063321007"
            target="_blank"
            rel="noopener noreferrer"
          >
            {locale === "ru" ? "Группа в Одноклассниках" : "OK group"}
          </a>
        </p>
      </div>
    </section>
  );
}
