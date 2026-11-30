import type { Metadata } from "next";

import { Workspace } from "@/components/workspace/Workspace";

export const metadata: Metadata = {
  title: "Ordexa · Workspace",
  description: "Send an order as a chemist shop (text, voice note or photo) and watch Ordexa read it into a draft bill.",
};

export default function AppPage() {
  return (
    <>
      <Workspace />
    </>
  );
}
