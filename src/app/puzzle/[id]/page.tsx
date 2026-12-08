import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PuzzleGame } from "@/components/PuzzleGame";
import { getPuzzle, puzzles } from "@/lib/puzzles";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, breadcrumbJsonLd, ogImage } from "@/lib/seo";

type Params = { id: string };

export function generateStaticParams() {
  return puzzles.map((puzzle) => ({ id: puzzle.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const puzzle = getPuzzle(id);

  if (!puzzle) return { title: "Нонограм" };

  const title = `${puzzle.ru} — японский кроссворд ${puzzle.size}×${puzzle.size} онлайн | Нонограм`;
  const description = `Разгадайте «${puzzle.ru}» — японский кроссворд ${puzzle.size}×${puzzle.size} онлайн, бесплатно и без регистрации. Подсказки, таймер и автосохранение.`;
  const url = absoluteUrl(`/puzzle/${puzzle.id}/`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "article",
      images: ogImage(`«${puzzle.ru}» — японский кроссворд ${puzzle.size}×${puzzle.size} онлайн`),
    },
  };
}

export default async function PuzzlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const puzzle = getPuzzle(id);

  if (!puzzle) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Японские кроссворды", path: "/yaponskie-krossvordy/" },
          { name: puzzle.ru },
        ])}
      />
      <PuzzleGame puzzle={puzzle} />
    </>
  );
}
