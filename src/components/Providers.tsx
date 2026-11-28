"use client";

import type { ReactNode } from "react";
import { AboutProvider } from "@/components/AboutProvider";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <AboutProvider>{children}</AboutProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
