import type { Metadata } from "next";

import { Archive } from "@/components/site/Pages";
import { Footer, Shell } from "@/components/site/Shell";

export const metadata: Metadata = { title: "Ordexa · Archive", description: "How Ordexa was built and measured: timeline, principles and evaluation evidence." };

export default function AboutPage() {
  return (
    <Shell page="archive">
      <Archive />
      <Footer />
    </Shell>
  );
}
