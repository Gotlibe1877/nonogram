import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { puzzleCatalog } from "@/lib/seo-catalog";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, ogImage } from "@/lib/seo";

const copy = seoContent.ru.beginner;
const catalog = puzzleCatalog((puzzle) => puzzle.diff !== "hard");

export const metadata: Metadata = {
  title: "Японские кроссворды для начинающих — с чего начать | Нонограм",
  description:
    "Как решать японские кроссворды новичку: что означают числа, три правила, частые ошибки и первые головоломки 8×8–10×10. Бесплатно и без регистрации.",
  alternates: {
    canonical: absoluteUrl("/yaponskie-krossvordy/dlya-nachinayushhih/"),
  },
  openGraph: {
    title: "Японские кроссворды для начинающих",
    description:
      "Правила простыми словами, первые шаги и ошибки, которых стоит избегать.",
    url: absoluteUrl("/yaponskie-krossvordy/dlya-nachinayushhih/"),
    images: ogImage("Японские кроссворды для начинающих"),
    type: "article",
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
            { name: "Для начинающих" },
          ]),
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="beginner" catalog={catalog} />
    </>
  );
}
