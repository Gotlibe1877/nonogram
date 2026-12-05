import type { Metadata } from "next";
import { VerifyEmailView } from "@/components/VerifyEmailView";

export const metadata: Metadata = {
  title: "Подтверждение email — Нонограм",
  description: "Подтверждение адреса электронной почты для аккаунта «Нонограм».",
  robots: { index: false, follow: false },
};

export default function VerifyEmailPage() {
  return <VerifyEmailView />;
}
