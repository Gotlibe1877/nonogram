"use client";

import type { ReactNode } from "react";
import { AboutProvider } from "@/components/AboutProvider";
import { DonateProvider } from "@/components/DonateProvider";
import { I18nProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <DonateProvider>
          <AboutProvider>{children}</AboutProvider>
        </DonateProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
