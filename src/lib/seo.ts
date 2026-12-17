import { withBase } from "@/lib/basePath";

// Адрес сайта задаётся при сборке: GitHub Pages по умолчанию, свой домен на VPS.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://gotlibe1877.github.io"
).replace(/\/+$/, "");

export function absoluteUrl(path: string) {
  return `${SITE_URL}${withBase(path)}`;
}

/** Стандартная OG-картинка с alt для предпросмотра в соцсетях. */
export function ogImage(alt: string) {
  return [
    {
      url: absoluteUrl("/og.jpg"),
      width: 1200,
      height: 630,
      alt,
    },
  ];
}

export type JsonLd = Record<string, unknown>;

export type CrumbItem = {
  name: string;
  /** Путь без базового префикса, например `/mural/bouquet/`. */
  path?: string;
};

export type ListItem = {
  name: string;
  path: string;
};

export type FaqItem = {
  question: string;
  answer: string;
};

const SITE_NAME = "Нонограм";

/** Описание сайта как каталога японских кроссвордов. */
export function webSiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    alternateName: ["Нонограмма", "Японские кроссворды онлайн"],
    url: absoluteUrl("/"),
    inLanguage: "ru",
    description:
      "Японские кроссворды онлайн бесплатно и без регистрации: головоломки 8×8–12×12 и большие картины из секторов.",
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
    },
  };
}

/** Организация-издатель: помогает поисковикам связать бренд и домен. */
export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    alternateName: ["Нонограмма", "Nonogramka"],
    url: absoluteUrl("/"),
    logo: absoluteUrl("/og.jpg"),
    email: "japcross@mail.ru",
    sameAs: [
      "https://vk.ru/nonogramka",
      "https://max.ru/join/XqWmFuLMR3NxL1A4InKSkf7joKPzPWMF0O9QEnrdHA8",
      "https://ok.ru/group/70000063321007",
    ],
    founder: {
      "@type": "Person",
      name: "Илья Даньшин",
    },
    description:
      "Японские кроссворды онлайн: головоломки 8×8–12×12 и большие картины из секторов. Бесплатно и без регистрации.",
  };
}

export function breadcrumbJsonLd(items: CrumbItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: absoluteUrl(item.path) } : {}),
    })),
  };
}

export function itemListJsonLd(name: string, items: ListItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(items: FaqItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}
