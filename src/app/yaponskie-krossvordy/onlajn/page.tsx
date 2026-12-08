import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { SeoLanding } from "@/components/SeoLanding";
import { muralCatalog, puzzleCatalog } from "@/lib/seo-catalog";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, breadcrumbJsonLd, faqJsonLd, ogImage } from "@/lib/seo";

const copy = seoContent.ru.online;
const groups = [
  { kind: "puzzles" as const, items: puzzleCatalog() },
  { kind: "murals" as const, items: muralCatalog() },
];
const catalog = [...puzzleCatalog(), ...muralCatalog()];

export const metadata: Metadata = {
  title: "Японские кроссворды онлайн — играть бесплатно без регистрации | Нонограм",
  description:
    "Играть в японские кроссворды онлайн бесплатно и без регистрации: головоломки 8×8–12×12 и большие картины из секторов. Ничего не нужно устанавливать.",
  alternates: { canonical: absoluteUrl("/yaponskie-krossvordy/onlajn/") },
  openGraph: {
    title: "Японские кроссворды онлайн — бесплатно и без регистрации",
    description:
      "Откройте головоломку в браузере и заполняйте клетки по числам. Без установки и регистрации.",
    url: absoluteUrl("/yaponskie-krossvordy/onlajn/"),
    images: ogImage("Японские кроссворды онлайн — бесплатно и без регистрации"),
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
            { name: "Онлайн" },
          ]),
          faqJsonLd(copy.faq),
        ]}
      />
      <SeoLanding page="online" groups={groups} />
    </>
  );
}
