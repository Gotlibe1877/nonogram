"use client";

import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";
import type { Cell } from "@/lib/game";
import type { Mural } from "@/lib/murals";

export function MuralViewer({
  mural,
  cells,
  onClose,
}: {
  mural: Mural;
  cells: Cell[];
  onClose: () => void;
}) {
  const { t, locale } = useI18n();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const name = locale === "ru" ? mural.ru : mural.en;

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="mural-viewer"
      role="dialog"
      aria-modal="true"
      aria-labelledby="viewer-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="mural-viewer__card">
        <header className="mural-viewer__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" aria-hidden="true"></span>
              {t("mural.eyebrow")} · {mural.width} × {mural.height}
            </p>
            <h2 id="viewer-title">
              {name}
              <span className="kanji" aria-hidden="true">
                {mural.jp}
              </span>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="win__close"
            aria-label={t("mural.close") as string}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="mural-viewer__frame">
          <div
            className="mural-viewer__picture"
            role="img"
            aria-label={`${name} — ${mural.width} × ${mural.height}`}
            style={{
              gridTemplateColumns: `repeat(${mural.width}, 1fr)`,
              aspectRatio: `${mural.width} / ${mural.height}`,
            }}
          >
            {cells.map((cell, index) => (
              <i key={index} className={cell === 1 ? "on" : undefined} />
            ))}
          </div>
        </div>

        <p className="mural-viewer__caption">
          <span className="kanji" aria-hidden="true">
            {mural.seal}
          </span>
          <span>
            {mural.width} × {mural.height}
          </span>
        </p>
      </div>
    </div>
  );
}
