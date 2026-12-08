import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { muralCatalog, puzzleCatalog } from "@/lib/seo-catalog";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, itemListJsonLd, ogImage } from "@/lib/seo";

const copy = seoContent.ru.hub;
const groups = [
  { kind: "puzzles" as const, items: puzzleCatalog() },
  { kind: "murals" as const, items: muralCatalog() },
];
const catalog = [...puzzleCatalog(), ...muralCatalog()];

export const metadata: Metadata = {
  title: "Японские кроссворды — правила, форматы и коллекция | Нонограм",
  description:
    "Что такое японский кроссворд, как читать числа, чем отличаются чёрно-белые и цветные, чем муралы отличаются от классики и с чего начать. Коллекция головоломок онлайн.",
  alternates: { canonical: absoluteUrl("/yaponskie-krossvordy/") },
  openGraph: {
    title: "Японские кроссворды — правила и коллекция | Нонограм",
    description:
      "Правила, форматы и коллекция японских кроссвордов: числа, группы клеток, муралы из секторов.",
    url: absoluteUrl("/yaponskie-krossvordy/"),
    images: ogImage("Японские кроссворды: правила, форматы и коллекция — Нонограм"),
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
            { name: "Японские кроссворды" },
          ]),
          itemListJsonLd(
            "Японские кроссворды онлайн",
            catalog.map((item) => ({ name: item.ru, path: item.path })),
          ),
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="hub" groups={groups} isHub />
    </>
  );
}
