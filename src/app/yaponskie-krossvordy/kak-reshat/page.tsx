import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { puzzleCatalog } from "@/lib/seo-catalog";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, itemListJsonLd, ogImage } from "@/lib/seo";

const copy = seoContent.ru.guide;
const catalog = puzzleCatalog((puzzle) => puzzle.diff !== "hard");
const url = absoluteUrl("/yaponskie-krossvordy/kak-reshat/");

export const metadata: Metadata = {
  title: "Как решать японские кроссворды — пошаговый гайд | Нонограм",
  description:
    "Пошаговый метод решения японских кроссвордов: полные линии, перекрытие, крестики, работа от краёв. Без угадывания. Примеры и тренировка 8×8–10×10.",
  alternates: { canonical: url },
  openGraph: {
    title: "Как решать японские кроссворды — пошаговый гайд",
    description:
      "Метод от чисел на краях до готовой картины: полные линии, перекрытие, пустые клетки, работа от краёв.",
    url,
    images: ogImage("Как решать японские кроссворды — пошаговый гайд"),
    type: "article",
    publishedTime: "2026-12-07T00:00:00+04:00",
    modifiedTime: "2026-12-07T00:00:00+04:00",
    authors: [absoluteUrl("/about/")],
    section: "Гайды",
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
            { name: "Как решать" },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: copy.title,
            description: copy.lead,
            url,
            mainEntityOfPage: url,
            inLanguage: "ru",
            datePublished: "2026-12-07",
            dateModified: "2026-12-07",
            author: { "@type": "Person", name: "Илья Даньшин" },
            publisher: {
              "@type": "Organization",
              name: "Нонограм",
              url: absoluteUrl("/"),
            },
          },
          itemListJsonLd(
            "Японские кроссворды для тренировки",
            catalog.map((item) => ({ name: item.ru, path: item.path })),
          ),
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="guide" catalog={catalog} />
    </>
  );
}
