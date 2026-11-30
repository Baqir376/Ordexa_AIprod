import demo from "@/data/demo.json";

/**
 * The live Ordexa server (Render). Empty = the workspace runs in sample mode only.
 * Tests on this PC can point it elsewhere with ?api=… (localhost pages only, so a link can never redirect the public site).
 */
function apiBase(): string {
  if (typeof window !== "undefined" && ["localhost", "127.0.0.1"].includes(location.hostname)) {
    const q = new URLSearchParams(location.search).get("api");
    if (q) return q.replace(/\/$/, "");
  }
  return (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
}
export const API = apiBase();

export type Option = { name: string; score: number; price: number | null };
export type Line = {
  qty: number;
  unit: string;
  heard: string;
  readAs: string | null;
  ambiguous: boolean;
  product: string | null;
  price: number | null;
  score: number | null;
  options: Option[];
};
export type Kind = "text" | "voice" | "photo";
export type Input = { kind: Kind; text?: string; imageUrl?: string; audioUrl?: string; label?: string };
export type Result = {
  live: boolean;
  shop: string;
  model: string;
  transcript: string | null;
  questions: string[];
  warnings: string[];
  lines: Line[];
  elapsedMs?: number;
};

export type Status = { state: "checking" | "waking" | "live" | "samples"; business?: string; products?: number };

export const SAMPLES = demo;

export async function checkLive(signal?: AbortSignal): Promise<Status> {
  if (!API) return { state: "samples" };
  const r = await fetch(`${API}/api/v1/public/try`, { signal });
  if (!r.ok) throw new Error(`server answered ${r.status}`);
  const j = await r.json();
  return j.enabled ? { state: "live", business: j.business, products: j.products } : { state: "samples" };
}

export class TryError extends Error {}

export async function runLive(body: { kind: "text" | "image" | "audio"; text?: string; media_base64?: string; media_type?: string }): Promise<Result> {
  const r = await fetch(`${API}/api/v1/public/try`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new TryError(j?.error?.message ?? `The live server answered ${r.status}.`);
  return {
    live: true,
    shop: "Madina Medical Store",
    model: j.model ?? "",
    transcript: j.transcript ?? null,
    questions: j.questions ?? [],
    warnings: j.warnings ?? [],
    lines: j.lines ?? [],
    elapsedMs: j.elapsed_ms,
  };
}

/** what the bill adds up to, given the shop's / staff's picks for unclear lines (unanswered lines count as 0) */
export function billTotal(lines: Line[], picks: Record<number, number>): { total: number; open: number } {
  let total = 0;
  let open = 0;
  lines.forEach((l, i) => {
    const c = l.ambiguous ? (picks[i] !== undefined ? l.options[picks[i]] : null) : l.product ? { price: l.price } : null;
    if (!c) open++;
    else total += (c.price ?? 0) * l.qty;
  });
  return { total, open };
}

export function sampleResult(id: string): Result {
  const s = SAMPLES.find((x) => x.id === id)!;
  return { live: false, shop: s.shop, model: s.model, transcript: s.transcript, questions: s.questions, warnings: s.warnings, lines: s.lines };
}

export function blobToBase64(b: Blob): Promise<string> {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(",")[1] ?? "");
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(b);
  });
}

/** phone photos are large: scale to 1600 px and re-encode as JPEG before sending */
export async function shrinkImage(file: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.86));
}
