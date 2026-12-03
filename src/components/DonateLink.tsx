"use client";

import { DONATE_URL } from "@/lib/donate";
import { useI18n } from "@/lib/i18n";

type Variant = "header" | "footer" | "about";

type GoatCounter = {
  count: (data: { path: string; title?: string; event?: boolean }) => void;
};

function trackDonate() {
  const counter = (window as Window & { goatcounter?: GoatCounter })
    .goatcounter;
  counter?.count({ path: "donate/click", title: "Donate", event: true });
}

export function DonateLink({
  variant = "footer",
}: {
  variant?: Variant;
}) {
  const { t } = useI18n();

  if (!DONATE_URL) return null;

  return (
    <a
      className={`donate-link donate-link--${variant}`}
      href={DONATE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("donate.aria") as string}
      onClick={trackDonate}
    >
      {variant !== "footer" ? (
        <svg
          className="donate-link__icon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      ) : null}
      <span className="donate-link__label">{t("donate.label")}</span>
    </a>
  );
}
