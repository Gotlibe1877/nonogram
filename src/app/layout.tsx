import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import { withBase } from "@/lib/basePath";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Нонограм — тушь, клетка и тишина",
  description:
    "Японские кроссворды в эстетике средневековой Японии: рисовая бумага, тушь и картина, которая проступает шаг за шагом.",
  icons: { icon: withBase("/favicon.svg") },
  openGraph: {
    title: "Нонограм — тушь, клетка и тишина",
    description:
      "Японские кроссворды в эстетике средневековой Японии: рисовая бумага, тушь и картина, которая проступает шаг за шагом.",
    type: "website",
    locale: "ru_RU",
  },
};

const themeInit = `(function () {
  var root = document.documentElement;
  root.classList.add("js");
  try {
    var stored = localStorage.getItem("nonogram:theme");
    if (stored === "dark" || stored === "light") {
      root.dataset.theme = stored;
    }
  } catch (error) {}
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>
        <Providers>
          <Header />
          <main id="top">{children}</main>
          <Footer />
          <RevealObserver />
        </Providers>
      </body>
    </html>
  );
}
