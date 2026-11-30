import type { Metadata } from "next";

import { Specs } from "@/components/site/Pages";
import { Footer, Shell } from "@/components/site/Shell";

export const metadata: Metadata = { title: "Ordexa · Specifications", description: "What Ordexa reads, how it matches, where data goes, and what retyping orders costs you." };

export default function SpecsPage() {
  return (
    <Shell page="specs">
      <Specs />
      <Footer />
    </Shell>
  );
}
