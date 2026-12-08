import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MuralGame } from "@/components/MuralGame";
import { getMural, murals } from "@/lib/murals";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, breadcrumbJsonLd, ogImage } from "@/lib/seo";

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

  const title = `${mural.ru} — японский кроссворд ${mural.width}×${mural.height} онлайн | Нонограм`;
  const description = `Соберите «${mural.ru}» — японский кроссворд ${mural.width}×${mural.height} по секторам 5×5 и 10×10. Бесплатно, без регистрации, с общим прогрессом.`;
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
      images: ogImage(`«${mural.ru}» — японский кроссворд ${mural.width}×${mural.height} онлайн`),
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

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Японские кроссворды", path: "/yaponskie-krossvordy/" },
          { name: mural.ru },
        ])}
      />
      <MuralGame mural={mural} />
    </>
  );
}
