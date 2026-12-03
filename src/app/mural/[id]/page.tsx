import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MuralGame } from "@/components/MuralGame";
import { getMural, murals } from "@/lib/murals";
import { absoluteUrl } from "@/lib/seo";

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

  const title = `${mural.ru} — большая картина ${mural.width}×${mural.height} | Нонограм`;
  const description = `Соберите «${mural.ru}» по секторам: ${mural.width}×${mural.height} клеток, режимы 5×5 и 10×10, общий прогресс.`;
  const url = absoluteUrl(`/mural/${mural.id}/`);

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
