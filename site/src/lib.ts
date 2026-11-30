export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (p: string) => `${BASE}/${p.replace(/^\//, "")}`;
export const REPO = "https://github.com/Baqir376/Ordexa_AIprod";
// the laptop edition installer, uploaded to the latest GitHub Release under a fixed name
export const DOWNLOAD = `${REPO}/releases/latest/download/OrdexaERP-Laptop-Setup.exe`;
export const EASE = [0.22, 1, 0.36, 1] as const; // expo-ish out: fast start, long soft landing
export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
