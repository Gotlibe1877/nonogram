"use client";

import { useDonate } from "@/components/DonateProvider";
import { donateEnabled } from "@/lib/donate";
import { useI18n } from "@/lib/i18n";

type Variant = "header" | "footer" | "about";

export function DonateButton({
  variant = "footer",
  onBeforeOpen,
}: {
  variant?: Variant;
  onBeforeOpen?: () => void;
}) {
  const { t } = useI18n();
  const { openDonate } = useDonate();

  if (!donateEnabled) return null;

  return (
    <button
      type="button"
      className={`donate-link donate-link--${variant}`}
      aria-haspopup="dialog"
      aria-label={t("donate.aria") as string}
      onClick={() => {
        onBeforeOpen?.();
        openDonate();
      }}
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
    </button>
  );
}
