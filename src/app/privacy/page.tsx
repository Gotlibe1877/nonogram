import type { Metadata } from "next";
import { PrivacyView } from "@/components/PrivacyView";
import { absoluteUrl, ogImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Конфиденциальность — Нонограм",
  description:
    "Как сайт «Нонограм» хранит прогресс, принимает донаты и использует аналитику без cookies.",
  alternates: { canonical: absoluteUrl("/privacy/") },
  openGraph: {
    title: "Конфиденциальность — Нонограм",
    description:
      "Прогресс — в браузере, платежи — через банки, аналитика — без cookies.",
    url: absoluteUrl("/privacy/"),
    images: ogImage("Политика конфиденциальности «Нонограм»"),
    type: "website",
  },
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
