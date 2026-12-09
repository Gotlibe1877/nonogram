import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { seoContent } from "@/lib/seo-content";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqJsonLd,
  ogImage,
} from "@/lib/seo";

const copy = seoContent.ru.notation;
const url = absoluteUrl("/yaponskie-krossvordy/oboznacheniya/");

export const metadata: Metadata = {
  title: "Обозначения и подсказки в японских кроссвордах | Нонограм",
  description:
    "Что означают числа, крестики и зачёркнутые подсказки в японских кроссвордах. Запас подсказок, восстановление раз в 30 минут, проверка ошибок и режимы муралов.",
  alternates: { canonical: url },
  openGraph: {
    title: "Обозначения и подсказки в японских кроссвордах",
    description:
      "Числа как длины групп, три состояния клетки, запас подсказок и проверка ошибок — коротко и по делу.",
    url,
    images: ogImage("Обозначения и подсказки в японских кроссвордах"),
    type: "article",
    publishedTime: "2026-12-09T00:00:00+04:00",
    modifiedTime: "2026-12-09T00:00:00+04:00",
    authors: [absoluteUrl("/about/")],
    section: "Справочник",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", path: "/" },
            { name: "Японские кроссворды", path: "/yaponskie-krossvordy/" },
            { name: "Обозначения и подсказки" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: copy.title,
            description: copy.lead,
            url,
            mainEntityOfPage: url,
            inLanguage: "ru",
            datePublished: "2026-12-09",
            dateModified: "2026-12-09",
            author: { "@type": "Person", name: "Илья Даньшин" },
            publisher: {
              "@type": "Organization",
              name: "Нонограм",
              url: absoluteUrl("/"),
            },
          },
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="notation" />
    </>
  );
}
