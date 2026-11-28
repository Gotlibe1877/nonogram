"use client";

import { useEffect } from "react";

/**
 * Добавляет .is-in блокам с .reveal, когда они попадают в вид.
 * Разметка приходит с сервера, поэтому наблюдаем после гидратации.
 */
export function RevealObserver() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));

    const showAll = () => {
      nodes.forEach((node) => node.classList.add("is-in"));
    };

    if (!("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);

  return null;
}
