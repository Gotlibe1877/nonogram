import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PuzzleGame } from "@/components/PuzzleGame";
import { getPuzzle, puzzles } from "@/lib/puzzles";
import { absoluteUrl } from "@/lib/seo";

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

  const title = `${puzzle.ru} — головоломка ${puzzle.size}×${puzzle.size} | Нонограм`;
  const description = `Разгадайте «${puzzle.ru}» — японский кроссворд ${puzzle.size}×${puzzle.size} в эстетике туши и рисовой бумаги.`;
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
      images: [{ url: absoluteUrl("/og.jpg"), width: 1200, height: 630 }],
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

  return <PuzzleGame puzzle={puzzle} />;
}
