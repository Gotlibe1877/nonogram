import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PuzzleGame } from "@/components/PuzzleGame";
import { getPuzzle, puzzles } from "@/lib/puzzles";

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

  return {
    title: `${puzzle.ru} — головоломка ${puzzle.size}×${puzzle.size} | Нонограм`,
    description: `Разгадайте «${puzzle.ru}» — японский кроссворд ${puzzle.size}×${puzzle.size} в эстетике туши и рисовой бумаги.`,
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
