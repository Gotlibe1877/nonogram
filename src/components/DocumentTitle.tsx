"use client";

import { useEffect } from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Обновляет заголовок вкладки при смене языка.
 * SEO-мета и OpenGraph остаются русскими — приоритет у RU-аудитории.
 */
export function DocumentTitle({ ru, en }: { ru: string; en: string }) {
  const { locale } = useI18n();

  useEffect(() => {
    const title = locale === "ru" ? ru : en;
    document.title = title;

    // Next.js может применить серверный title после гидратации:
    // повторяем после того, как метаданные улягутся
    const timer = window.setTimeout(() => {
      document.title = title;
    }, 120);

    return () => window.clearTimeout(timer);
  }, [locale, ru, en]);

  return null;
}
