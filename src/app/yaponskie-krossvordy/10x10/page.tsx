import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { puzzleCatalog } from "@/lib/seo-catalog";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, itemListJsonLd, ogImage } from "@/lib/seo";

const copy = seoContent.ru.size;
const catalog = puzzleCatalog((puzzle) => puzzle.size === 10);

export const metadata: Metadata = {
  title: "Японские кроссворды 10×10 — играть онлайн | Нонограм",
  description:
    "Четыре японских кроссворда 10×10: «Сакура», «Тории», «Журавль» и «Волна». Бесплатно, без регистрации, по 5–15 минут на головоломку.",
  alternates: { canonical: absoluteUrl("/yaponskie-krossvordy/10x10/") },
  openGraph: {
    title: "Японские кроссворды 10×10 — играть онлайн",
    description:
      "Головоломки 10×10 для первого знакомства: понятные подсказки и узнаваемые картинки.",
    url: absoluteUrl("/yaponskie-krossvordy/10x10/"),
    images: ogImage("Японские кроссворды 10×10 — играть онлайн"),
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
            { name: "10×10" },
          ]),
          itemListJsonLd(
            "Японские кроссворды 10×10",
            catalog.map((item) => ({ name: item.ru, path: item.path })),
          ),
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="size" catalog={catalog} />
    </>
  );
}
