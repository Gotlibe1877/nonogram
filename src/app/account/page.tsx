import type { Metadata } from "next";
import { AccountView } from "@/components/AccountView";

export const metadata: Metadata = {
  title: "Личный кабинет — Нонограм",
  description:
    "Локальный прогресс, настройки и резервная копия: головоломки, муралы и подсказки в одном месте.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountView />;
}
