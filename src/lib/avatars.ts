export const AVATAR_KEY = "nonogram:avatar";
export const AVATAR_EVENT = "nonogram:avatar-change";

export type Avatar = {
  id: string;
  index: number;
  src: string;
};

export const AVATARS: Avatar[] = Array.from({ length: 36 }, (_, index) => {
  const number = index + 1;
  const id = `avatar-${String(number).padStart(2, "0")}`;

  return {
    id,
    index: number,
    src: `/avatars/${id}.webp`,
  };
});

export type AvatarStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function isAvatarId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    AVATARS.some((avatar) => avatar.id === value)
  );
}

export function readAvatar(storage: AvatarStorage | null): string | null {
  try {
    const value = storage?.getItem(AVATAR_KEY);
    return isAvatarId(value) ? value : null;
  } catch {
    return null;
  }
}

export function saveAvatar(
  storage: AvatarStorage,
  id: string | null,
): void {
  if (id !== null && isAvatarId(id)) {
    storage.setItem(AVATAR_KEY, id);
  } else {
    storage.removeItem(AVATAR_KEY);
  }
}

export function avatarSrc(id: string | null): string | null {
  if (!id) return null;
  return AVATARS.find((avatar) => avatar.id === id)?.src ?? null;
}
