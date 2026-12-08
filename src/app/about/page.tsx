import type { Metadata } from "next";
import { AboutView } from "@/components/AboutView";
import { JsonLd } from "@/components/JsonLd";
import { aboutContent } from "@/lib/about-content";
import { absoluteUrl, breadcrumbJsonLd, ogImage, organizationJsonLd } from "@/lib/seo";

const copy = aboutContent.ru;

export const metadata: Metadata = {
  title: "О проекте — Нонограм",
  description:
    "«Нонограм» — спокойные японские кроссворды без рекламы и обязательной регистрации. Кто делает проект, как он устроен, как поддержать и куда писать.",
  alternates: { canonical: absoluteUrl("/about/") },
  openGraph: {
    title: "О проекте — Нонограм",
    description:
      "Кто делает «Нонограм», как устроен сайт, как поддержать проект и куда писать.",
    url: absoluteUrl("/about/"),
    images: ogImage("О проекте «Нонограм»"),
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "Главная", path: "/" },
            { name: "О проекте" },
          ]),
          organizationJsonLd(),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "О проекте — Нонограм",
            url: absoluteUrl("/about/"),
            inLanguage: "ru",
            mainEntity: organizationJsonLd(),
          },
        ]}
      />
      <AboutView />
    </>
  );
}
