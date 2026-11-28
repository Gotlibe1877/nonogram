"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { StepDiagram } from "@/components/StepDiagram";
import { TrainingCatalog } from "@/components/TrainingCatalog";

const steps = [
  {
    num: "1",
    variant: "numbers",
    title: "how.1.title",
    text: "how.1.text",
    alt: "how.1.alt",
  },
  {
    num: "2",
    variant: "overlap",
    title: "how.2.title",
    text: "how.2.text",
    alt: "how.2.alt",
  },
  {
    num: "3",
    variant: "crosses",
    title: "how.3.title",
    text: "how.3.text",
    alt: "how.3.alt",
  },
] as const;

export function HowTo() {
  const { t } = useI18n();
  const [showCatalog, setShowCatalog] = useState(false);

  useEffect(() => {
    let timers: number[] = [];
    let cancelled = false;

    const scrollToGate = () => {
      if (cancelled) return;
      const gate = document.getElementById("training");
      if (!gate) return;
      window.scrollTo({
        top: gate.getBoundingClientRect().top + window.scrollY - 88,
        behavior: "instant",
      });
    };

    const cancel = () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      timers = [];
    };

    const openFromHash = () => {
      if (window.location.hash !== "#training") return;
      setShowCatalog(true);
      cancelled = false;
      requestAnimationFrame(scrollToGate);
      // браузер прокручивает к якорю до раскладки и «доезжает» мимо:
      // повторяем после раскрытия панели и загрузки шрифтов
      timers = [450, 900, 1400].map((ms) => window.setTimeout(scrollToGate, ms));
    };

    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });

    return () => {
      cancel();
      window.removeEventListener("hashchange", openFromHash);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
    };
  }, []);

  return (
    <section className="section wrap" id="how">
      <div className="section__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true"></span>
            <span>{t("how.eyebrow")}</span>
          </p>
          <h2 className="section__title">{t("how.title")}</h2>
          <p className="section__lead">{t("how.lead")}</p>
        </div>
        <span className="section__kanji" aria-hidden="true">
          作法
        </span>
      </div>

      <div className="steps">
        {steps.map((step) => (
          <article className="step reveal" key={step.num}>
            <span className="step__num" aria-hidden="true">
              {step.num}
            </span>
            <h3>{t(step.title)}</h3>
            <StepDiagram variant={step.variant} label={t(step.alt) as string} />
            <p>{t(step.text)}</p>
          </article>
        ))}
      </div>

      <aside className="how-note">
        <span className="how-note__mark kanji" aria-hidden="true">
          縦
        </span>
        <p>{t("how.note.text")}</p>
      </aside>

      <div className="practice-gate" id="training">
        <label className="gate">
          <input
            type="checkbox"
            className="gate__input"
            checked={showCatalog}
            onChange={(event) => setShowCatalog(event.target.checked)}
            aria-controls="training-panel"
          />
          <span className="gate__box" aria-hidden="true"></span>
          <span className="gate__text">
            <span className="gate__ask">{t("gate.ask")}</span>
            <span className="gate__hint">{t("gate.hint")}</span>
          </span>
        </label>

        <div
          id="training-panel"
          className={`gate-panel${showCatalog ? " is-open" : ""}`}
          aria-hidden={!showCatalog}
          inert={!showCatalog}
        >
          <div className="gate-panel__inner">
            <TrainingCatalog />
          </div>
        </div>
      </div>
    </section>
  );
}
