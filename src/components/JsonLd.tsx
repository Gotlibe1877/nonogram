import type { FaqItem, JsonLd } from "@/lib/seo";

/** Вставляет JSON-LD разметку в статический HTML страницы. */
export function JsonLd({ data }: { data: JsonLd | JsonLd[] }) {
  const list = Array.isArray(data) ? data : [data];
  const json = JSON.stringify(list.length === 1 ? list[0] : list).replace(
    /</g,
    "\\u003c",
  );

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export function FaqBlock({
  title,
  items,
}: {
  title: string;
  items: FaqItem[];
}) {
  return (
    <section className="seo-faq" aria-labelledby="seo-faq-title">
      <h2 id="seo-faq-title" className="section__title">
        {title}
      </h2>
      <dl className="seo-faq__list">
        {items.map((item) => (
          <div className="seo-faq__item" key={item.question}>
            <dt>{item.question}</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
