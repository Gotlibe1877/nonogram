"use client";

import { useEffect, useRef } from "react";
import { DonateButton } from "@/components/DonateButton";
import { withBase } from "@/lib/basePath";
import { donateEnabled } from "@/lib/donate";
import { trapFocus } from "@/lib/focus-trap";
import { useI18n } from "@/lib/i18n";

const EMAIL = "japcross@mail.ru";

export function AboutDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    triggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else trapFocus(event, cardRef.current);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
      triggerRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="win about-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div ref={cardRef} className="win__card about__card">
        <button
          ref={closeRef}
          type="button"
          className="win__close"
          aria-label={t("mural.close") as string}
          onClick={onClose}
        >
          ×
        </button>

        <span className="win__seal about__seal kanji" aria-hidden="true">
          墨
        </span>
        <h2 id="about-title">{t("about.title")}</h2>

        <p className="about__haiku">
          <span>{t("about.haiku1")}</span>
          <span>{t("about.haiku2")}</span>
          <span>{t("about.haiku3")}</span>
        </p>

        <p className="about__text">{t("about.text")}</p>
        <p className="about__signature">{t("about.signature")}</p>

        {donateEnabled ? (
          <>
            <p className="about__donate">{t("donate.note")}</p>
            <DonateButton variant="about" onBeforeOpen={onClose} />
          </>
        ) : null}

        <a
          className="about__mail"
          href={withBase("/about/")}
          onClick={onClose}
        >
          {t("about.more")}
        </a>

        <a className="about__mail" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
      </div>
    </div>
  );
}
