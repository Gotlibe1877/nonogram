import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import { withBase } from "@/lib/basePath";
import { absoluteUrl, SITE_URL } from "@/lib/seo";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { Analytics } from "@/components/Analytics";
import "./fonts.css";
import "./globals.css";

const title = "Нонограм — тушь, клетка и тишина";
const description =
  "Японские кроссворды в эстетике средневековой Японии: рисовая бумага, тушь и картина, которая проступает шаг за шагом.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: absoluteUrl("/") },
  icons: {
    icon: withBase("/favicon.svg"),
    apple: withBase("/apple-touch-icon.png"),
  },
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

export const viewport: Viewport = {
  themeColor: "#f4efe6",
  colorScheme: "light dark",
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
          <Analytics />
        </Providers>
      </body>
    </html>
  );
}
