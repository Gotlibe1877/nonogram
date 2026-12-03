"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DonateDialog } from "@/components/DonateDialog";
import { donateEnabled } from "@/lib/donate";

type DonateValue = {
  openDonate: () => void;
};

const DonateContext = createContext<DonateValue | null>(null);

export function DonateProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openDonate = useCallback(() => setOpen(true), []);
  const closeDonate = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ openDonate }), [openDonate]);

  return (
    <DonateContext.Provider value={value}>
      {children}
      {donateEnabled ? (
        <DonateDialog open={open} onClose={closeDonate} />
      ) : null}
    </DonateContext.Provider>
  );
}

export function useDonate() {
  const context = useContext(DonateContext);
  if (!context) {
    throw new Error("useDonate must be used inside DonateProvider");
  }
  return context;
}
