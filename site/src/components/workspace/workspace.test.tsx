import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { billTotal, type Line, type Result, sampleResult, SAMPLES } from "./api";
import { Bill } from "./Bill";

describe("samples", () => {
  it("has the five judge sample inputs, each with real recorded lines", () => {
    expect(SAMPLES.map((s) => s.id)).toEqual(["text", "urdu", "photo", "voice_mixed", "voice_urdu"]);
    for (const s of SAMPLES) expect(s.lines.length).toBeGreaterThan(0);
  });

  it("asks about Risek in the Roman Urdu order and never picks it by itself", () => {
    const r = sampleResult("text");
    const risek = r.lines.find((l) => l.heard.toLowerCase().includes("risek"))!;
    expect(risek.ambiguous).toBe(true);
    expect(risek.product).toBeNull();
    expect(risek.options.map((o) => o.name)).toContain("RISEK SACHET 20MG");
    expect(r.questions[0]).toMatch(/konsa chahiye/);
  });

  it("keeps the voice-note transcript and photo reading from the real run", () => {
    expect(sampleResult("voice_mixed").transcript).toMatch(/glue ko phage/);
    expect(sampleResult("photo").lines).toHaveLength(5);
  });
});

describe("billTotal", () => {
  const lines = sampleResult("text").lines as Line[];

  it("counts unanswered lines as open and leaves them out of the total", () => {
    expect(billTotal(lines, {})).toEqual({ total: 7800 + 600, open: 1 });
  });

  it("adds the chosen option's price once the question is answered (bill W-000001 = Rs 9,900)", () => {
    const i = lines.findIndex((l) => l.ambiguous);
    expect(billTotal(lines, { [i]: 0 })).toEqual({ total: 9900, open: 0 });
  });

  it("is zero for an order with no lines", () => {
    expect(billTotal([], {})).toEqual({ total: 0, open: 0 });
  });
});

function Harness({ r }: { r: Result }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  return <Bill r={r} onNew={() => {}} picks={picks} setPicks={setPicks} />;
}

describe("<Bill>", () => {
  it("blocks approval until every unclear line is answered, then approves", () => {
    render(<Harness r={sampleResult("text")} />);
    const approve = screen.getByRole("button", { name: /answer the questions first/i });
    expect(approve).toBeDisabled();
    expect(screen.getByText("1 to answer")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /RISEK SACHET 20MG/ }));
    const ready = screen.getByRole("button", { name: "Approve & bill" });
    expect(ready).toBeEnabled();

    fireEvent.click(ready);
    expect(screen.getByText("Billed")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /new order/i })).toBeInTheDocument();
  });

  it("explains when a message has no medicines instead of drafting an empty bill", () => {
    render(<Harness r={{ ...sampleResult("text"), lines: [] }} />);
    expect(screen.getByText(/No medicines in this message/)).toBeInTheDocument();
  });

  it("shows Urdu as the shop wrote it, with what it was read as", () => {
    render(<Harness r={sampleResult("urdu")} />);
    expect(screen.getByText("Panadol Extra Tablets")).toBeInTheDocument();
    expect(screen.getByText("panadol extra")).toBeInTheDocument();
  });
});
