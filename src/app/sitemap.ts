import type { MetadataRoute } from "next";
import { murals } from "@/lib/murals";
import { puzzles } from "@/lib/puzzles";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: absoluteUrl("/"),
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...murals.map((mural) => ({
      url: absoluteUrl(`/mural/${mural.id}/`),
      lastModified: new Date(`${mural.release}-01T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...puzzles.map((puzzle) => ({
      url: absoluteUrl(`/puzzle/${puzzle.id}/`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    {
      url: absoluteUrl("/yaponskie-krossvordy/"),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
    {
      url: absoluteUrl("/yaponskie-krossvordy/kak-reshat/"),
      lastModified: new Date("2026-12-07T00:00:00Z"),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: absoluteUrl("/yaponskie-krossvordy/oboznacheniya/"),
      lastModified: new Date("2026-12-09T00:00:00Z"),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    },
    {
      url: absoluteUrl("/yaponskie-krossvordy/onlajn/"),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    },
    {
      url: absoluteUrl("/yaponskie-krossvordy/10x10/"),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: absoluteUrl("/yaponskie-krossvordy/dlya-nachinayushhih/"),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
    {
      url: absoluteUrl("/about/"),
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    },
    {
      url: absoluteUrl("/privacy/"),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
