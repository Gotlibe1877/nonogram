import type { Metadata } from "next";
import { ResetPasswordView } from "@/components/ResetPasswordView";

export const metadata: Metadata = {
  title: "Новый пароль — Нонограм",
  description: "Установка нового пароля для аккаунта «Нонограм».",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return <ResetPasswordView />;
}
