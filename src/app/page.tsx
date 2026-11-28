import { DocumentTitle } from "@/components/DocumentTitle";
import { Hero } from "@/components/Hero";
import { MuralsSection } from "@/components/MuralsSection";
import { HowTo } from "@/components/HowTo";
import { QuoteBand } from "@/components/QuoteBand";

export default function HomePage() {
  return (
    <>
      <DocumentTitle
        ru="Нонограм — тушь, клетка и тишина"
        en="Nonogram — cells, ink and quiet"
      />
      <Hero />
      <MuralsSection />
      <HowTo />
      <QuoteBand />
    </>
  );
}
