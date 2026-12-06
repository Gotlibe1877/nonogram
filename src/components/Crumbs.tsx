import { withBase } from "@/lib/basePath";

export type Crumb = { name: string; path?: string };

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="crumbs" aria-label="Хлебные крошки">
      <ol>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`}>
              {item.path && !last ? (
                <a href={withBase(item.path)}>{item.name}</a>
              ) : (
                <span aria-current={last ? "page" : undefined}>
                  {item.name}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
