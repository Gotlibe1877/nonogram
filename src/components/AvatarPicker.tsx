"use client";

import { withBase } from "@/lib/basePath";
import { AVATARS } from "@/lib/avatars";
import { useI18n } from "@/lib/i18n";

export function AvatarPicker({
  selected,
  onSelect,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const { t } = useI18n();

  return (
    <div className="avatar-picker">
      <div
        className="avatar-grid"
        role="group"
        aria-label={t("account.avatar") as string}
      >
        {AVATARS.map((avatar) => (
          <button
            key={avatar.id}
            type="button"
            className={`avatar-option${selected === avatar.id ? " is-active" : ""}`}
            aria-pressed={selected === avatar.id}
            aria-label={`${t("account.avatar")} ${avatar.index + 1}`}
            onClick={() => onSelect(avatar.id)}
          >
            <img
              src={withBase(avatar.src)}
              alt=""
              width={192}
              height={192}
            />
          </button>
        ))}
      </div>

      <button
        type="button"
        className="tool-btn avatar-clear"
        onClick={() => onSelect(null)}
        disabled={selected === null}
      >
        {t("account.avatar.clear")}
      </button>
    </div>
  );
}
