import { Nav, SmoothScroll } from "@/components/Chrome";
import { SplineSlot, WorkspaceCta } from "@/components/Cta";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Intro } from "@/components/Intro";
import { LaptopScrub } from "@/components/LaptopScrub";
import { Problem } from "@/components/Problem";
import { ScrollRail } from "@/components/ScrollRail";
import { Bento, Download, Evidence, Footer, Safety } from "@/components/Sections";
import { PlayMatcher, ScrollWords } from "@/components/Signature";

export default function Home() {
  return (
    <Intro>
      <SmoothScroll />
      <Nav />
      <ScrollRail />
      <main>
        <Hero />
        <ScrollWords />
        <Problem />
        <PlayMatcher />
        <HowItWorks />
        <LaptopScrub />
        <WorkspaceCta />
        <SplineSlot />
        <Bento />
        <Evidence />
        <Safety />
        <Download />
      </main>
      <Footer />
    </Intro>
  );
}
