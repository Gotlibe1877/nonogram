import type { Metadata } from "next";
import { AdminView } from "@/components/AdminView";

export const metadata: Metadata = {
  title: "Админка — Нонограм",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminPage() {
  return <AdminView />;
}
