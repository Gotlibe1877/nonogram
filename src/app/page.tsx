import { DocumentTitle } from "@/components/DocumentTitle";
import { Hero } from "@/components/Hero";
import { HomeSeo } from "@/components/HomeSeo";
import { JsonLd } from "@/components/JsonLd";
import { MuralsSection } from "@/components/MuralsSection";
import { HowTo } from "@/components/HowTo";
import { QuoteBand } from "@/components/QuoteBand";
import { seoContent } from "@/lib/seo-content";
import { absoluteUrl, faqJsonLd, organizationJsonLd, webSiteJsonLd } from "@/lib/seo";
import type { Metadata } from "next";

const title =
  "Японские кроссворды онлайн — играть бесплатно без регистрации | Нонограм";
const description =
  "Японские кроссворды онлайн бесплатно и без регистрации: головоломки 8×8–12×12 и большие картины из секторов. Прогресс сохраняется в браузере автоматически.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    title,
    description,
    url: absoluteUrl("/"),
    siteName: "Нонограм",
    type: "website",
    locale: "ru_RU",
    images: [
      {
        url: absoluteUrl("/og.jpg"),
        width: 1200,
        height: 630,
        alt: "Нонограм — японские кроссворды: гейша и самурай на фоне пагоды и сакуры.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [absoluteUrl("/og.jpg")],
  },
};

export default function HomePage() {
  const faq = seoContent.ru.home.faq;

  return (
    <>
      <JsonLd data={[webSiteJsonLd(), organizationJsonLd(), faqJsonLd(faq)]} />
      <DocumentTitle
        ru="Японские кроссворды онлайн — Нонограм"
        en="Japanese crosswords online — Nonogram"
      />
      <Hero />
      <MuralsSection />
      <HomeSeo />
      <HowTo />
      <QuoteBand />
    </>
  );
}
