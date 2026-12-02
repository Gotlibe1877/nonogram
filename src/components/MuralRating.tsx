"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { useI18n } from "@/lib/i18n";
import {
  RATING_MAX,
  readRating,
  saveRating,
  type RatingStorage,
} from "@/lib/ratings";

function localRatingStorage(): RatingStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function Chrysanthemum({ filled }: { filled: boolean }) {
  return (
    <svg
      className="mural-rating__flower"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <g
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.4}
        strokeLinejoin="round"
      >
        {Array.from({ length: 12 }, (_, index) => (
          <ellipse
            key={index}
            cx="12"
            cy="5.2"
            rx="2.3"
            ry="4.8"
            transform={`rotate(${index * 30} 12 12)`}
          />
        ))}
        <circle cx="12" cy="12" r="2.2" />
      </g>
    </svg>
  );
}

export function MuralRating({
  muralId,
  compact = false,
  readOnly = false,
  value,
}: {
  muralId: string;
  compact?: boolean;
  readOnly?: boolean;
  /** Контролируемое значение для кабинета и других статичных мест. */
  value?: number;
}) {
  const { t } = useI18n();
  const [ownValue, setOwnValue] = useState(0);
  const [hover, setHover] = useState(0);
  const rating = value ?? ownValue;

  useEffect(() => {
    if (value === undefined) {
      setOwnValue(readRating(localRatingStorage(), muralId));
    }
  }, [muralId, value]);

  const choose = (next: number) => {
    if (readOnly) return;
    const ratingValue = rating === next ? 0 : next;
    if (value === undefined) setOwnValue(ratingValue);
    saveRating(localRatingStorage(), muralId, ratingValue);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (readOnly) return;

    let next = rating;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      next = rating ? Math.min(RATING_MAX, rating + 1) : 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      next = rating ? Math.max(1, rating - 1) : RATING_MAX;
    } else if (event.key === "Home") {
      next = 1;
    } else if (event.key === "End") {
      next = RATING_MAX;
    } else {
      return;
    }

    event.preventDefault();
    choose(next);
    const buttons =
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button");
    buttons[next - 1]?.focus();
  };

  const shown = hover || rating;
  const valueText = rating
    ? `${rating} ${t("mural.of")} ${RATING_MAX}`
    : (t("rating.none") as string);

  return (
    <div
      className={`mural-rating${compact ? " is-compact" : ""}`}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={
        readOnly
          ? `${t("rating.label")}: ${valueText}`
          : (t("rating.label") as string)
      }
      onKeyDown={readOnly ? undefined : onKeyDown}
    >
      {!compact ? (
        <span className="mural-rating__label">{t("rating.label")}</span>
      ) : null}

      <span className="mural-rating__flowers">
        {Array.from({ length: RATING_MAX }, (_, index) => {
          const flower = index + 1;
          const filled = flower <= (readOnly ? rating : shown);

          if (readOnly) {
            return (
              <span
                key={flower}
                className={`mural-rating__item${flower <= rating ? " is-on" : ""}`}
              >
                <Chrysanthemum filled={filled} />
              </span>
            );
          }

          return (
            <button
              key={flower}
              type="button"
              role="radio"
              aria-checked={rating === flower}
              aria-label={`${flower} ${t("mural.of")} ${RATING_MAX}`}
              tabIndex={
                rating === flower || (rating === 0 && flower === 1) ? 0 : -1
              }
              className={`mural-rating__item${flower <= shown ? " is-on" : ""}`}
              onClick={() => choose(flower)}
              onMouseEnter={() => setHover(flower)}
              onMouseLeave={() => setHover(0)}
              onFocus={() => setHover(flower)}
              onBlur={() => setHover(0)}
            >
              <Chrysanthemum filled={filled} />
            </button>
          );
        })}
      </span>

      {!compact ? (
        <span className="mural-rating__value">
          {rating > 0 ? `${rating}/${RATING_MAX}` : ""}
        </span>
      ) : null}
    </div>
  );
}
