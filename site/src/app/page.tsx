import { Nav, SmoothScroll } from "@/components/Chrome";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { Intro } from "@/components/Intro";
import { Problem } from "@/components/Problem";
import { Bento, Download, Evidence, Footer, Safety } from "@/components/Sections";
import { TryIt } from "@/components/TryIt";

export default function Home() {
  return (
    <Intro>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <TryIt />
        <Bento />
        <Evidence />
        <Safety />
        <Download />
      </main>
      <Footer />
    </Intro>
  );
}
