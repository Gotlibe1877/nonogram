"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AboutDialog } from "@/components/AboutDialog";

type AboutValue = {
  openAbout: () => void;
};

const AboutContext = createContext<AboutValue | null>(null);

export function AboutProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openAbout = useCallback(() => setOpen(true), []);
  const closeAbout = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ openAbout }), [openAbout]);

  return (
    <AboutContext.Provider value={value}>
      {children}
      <AboutDialog open={open} onClose={closeAbout} />
    </AboutContext.Provider>
  );
}

export function useAbout() {
  const context = useContext(AboutContext);
  if (!context) {
    throw new Error("useAbout must be used inside AboutProvider");
  }
  return context;
}
