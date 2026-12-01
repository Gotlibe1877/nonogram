import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MuralGame } from "@/components/MuralGame";
import { getMural, murals } from "@/lib/murals";

type Params = { id: string };

export function generateStaticParams() {
  return murals.map((mural) => ({ id: mural.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const mural = getMural(id);

  if (!mural) return { title: "Нонограм" };

  return {
    title: `${mural.ru} — большая картина ${mural.width}×${mural.height} | Нонограм`,
    description: `Соберите «${mural.ru}» по секторам: ${mural.width}×${mural.height} клеток, режимы 5×5 и 10×10, общий прогресс.`,
  };
}

export default async function MuralPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { id } = await params;
  const mural = getMural(id);

  if (!mural) notFound();

  return <MuralGame mural={mural} />;
}
