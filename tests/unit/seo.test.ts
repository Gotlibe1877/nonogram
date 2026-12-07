import { describe, expect, it } from "vitest";
import {
  absoluteUrl,
  breadcrumbJsonLd,
  faqJsonLd,
  itemListJsonLd,
  organizationJsonLd,
  webSiteJsonLd,
} from "@/lib/seo";

describe("structured data", () => {
  it("WebSite описывает каталог кроссвордов", () => {
    const data = webSiteJsonLd() as Record<string, unknown>;
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@type"]).toBe("WebSite");
    expect(data.name).toBe("Нонограм");
    expect(String(data.url)).toMatch(/^https:\/\//);
    expect(data.inLanguage).toBe("ru");
  });

  it("Organization связывает бренд, домен и контакт", () => {
    const data = organizationJsonLd() as Record<string, unknown>;
    expect(data["@type"]).toBe("Organization");
    expect(data.name).toBe("Нонограм");
    expect(data.email).toBe("japcross@mail.ru");
    expect(String(data.url)).toMatch(/^https:\/\//);
    expect((data.founder as Record<string, unknown>).name).toBe("Илья Даньшин");
  });

  it("BreadcrumbList нумерует элементы по порядку", () => {
    const data = breadcrumbJsonLd([
      { name: "Главная", path: "/" },
      { name: "Японские кроссворды", path: "/yaponskie-krossvordy/" },
      { name: "Букет" },
    ]) as { itemListElement: Array<Record<string, unknown>> };

    expect(data.itemListElement).toHaveLength(3);
    expect(data.itemListElement[0].position).toBe(1);
    expect(data.itemListElement[2].position).toBe(3);
    expect(data.itemListElement[2].item).toBeUndefined();
    expect(data.itemListElement[1].item).toBe(
      absoluteUrl("/yaponskie-krossvordy/"),
    );
  });

  it("ItemList считает количество и нумерует ссылки", () => {
    const data = itemListJsonLd("Кроссворды 10×10", [
      { name: "Сакура", path: "/puzzle/sakura/" },
      { name: "Тории", path: "/puzzle/torii/" },
    ]) as {
      numberOfItems: number;
      itemListElement: Array<Record<string, unknown>>;
    };

    expect(data.numberOfItems).toBe(2);
    expect(data.itemListElement[1].name).toBe("Тории");
    expect(data.itemListElement[1].url).toBe(absoluteUrl("/puzzle/torii/"));
  });

  it("FAQPage превращает пары в Question и Answer", () => {
    const data = faqJsonLd([
      { question: "Нужна ли регистрация?", answer: "Нет." },
    ]) as { mainEntity: Array<Record<string, unknown>> };

    expect(data.mainEntity[0]["@type"]).toBe("Question");
    expect(data.mainEntity[0].name).toBe("Нужна ли регистрация?");
    expect(
      (data.mainEntity[0].acceptedAnswer as Record<string, unknown>).text,
    ).toBe("Нет.");
  });

  it("absoluteUrl не добавляет лишний слэш", () => {
    expect(absoluteUrl("/")).toMatch(/\/$/);
    expect(absoluteUrl("/privacy/")).toMatch(/\/privacy\/$/);
  });
});
