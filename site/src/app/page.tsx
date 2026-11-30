import { LaptopScrub } from "@/components/LaptopScrub";
import { PlayMatcher } from "@/components/Signature";
import { Chapters, GetStarted, Hero, Manifesto } from "@/components/site/Landing";
import { Footer, Shell } from "@/components/site/Shell";

export default function Home() {
  return (
    <Shell page="index" preload>
      <main>
        <Hero />
        <Manifesto />
        <Chapters />
        <LaptopScrub />
        <PlayMatcher />
        <GetStarted />
      </main>
      <Footer />
    </Shell>
  );
}
