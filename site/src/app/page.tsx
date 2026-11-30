import { Nav, SmoothScroll } from "@/components/Chrome";
import { SplineSlot, WorkspaceCta } from "@/components/Cta";
import { Cursor } from "@/components/Cursor";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Intro } from "@/components/Intro";
import { LaptopScrub } from "@/components/LaptopScrub";
import { Problem, Ticker } from "@/components/Problem";
import { ScrollRail } from "@/components/ScrollRail";
import { Bento, Download, Evidence, Footer, Safety } from "@/components/Sections";
import { PlayMatcher, ScrollWords } from "@/components/Signature";
import { SoundEngine } from "@/components/Sound";

export default function Home() {
  return (
    <Intro>
      <Cursor />
      <SoundEngine />
      <SmoothScroll />
      <Nav />
      <ScrollRail />
      <main>
        <Hero />
        <ScrollWords />
        <Ticker />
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
