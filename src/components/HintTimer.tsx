"use client";

import { useEffect, useState } from "react";
import { formatTime } from "@/lib/game";

/**
 * Отдельный таймер подсказок: обновляется раз в секунду, не перерисовывая
 * доску на 2500 клеток.
 */
export function HintTimer({ nextAt }: { nextAt: number }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      {formatTime(Math.max(0, Math.ceil((nextAt - now) / 1_000)))}
    </>
  );
}
