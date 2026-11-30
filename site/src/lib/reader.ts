/**
 * A tiny in-browser order reader, used by the landing page's order box and the concierge for instant previews:
 * quantities (digits and Urdu number words), pack words and look-alike brands, against a slice of the demo
 * business's real catalogue. The real AI (speech, Urdu script, photos, the full catalogue) runs on the server.
 */
export type Product = { name: string; brand: string; price: number; form?: string };
// a slice of the demo business's real catalogue (names and demo prices from Ordexa's recorded runs)
export const CATALOGUE: Product[] = [
  { name: "Augmentin 625mg Tablets", brand: "augmentin", price: 780, form: "625" },
  { name: "Augmentin BD 12s TAB", brand: "augmentin", price: 400, form: "bd" },
  { name: "RISEK SACHET 20MG", brand: "risek", price: 300, form: "sachet" },
  { name: "Risek 20mg Capsules", brand: "risek", price: 510, form: "capsule" },
  { name: "RISEK 40MG CAP", brand: "risek", price: 450, form: "40" },
  { name: "GAVISCON LIQD", brand: "gaviscon", price: 200 },
  { name: "Panadol Extra Tablets", brand: "panadol", price: 620, form: "extra" },
  { name: "Panadol 500mg Tablets", brand: "panadol", price: 450, form: "500" },
  { name: "Calpol Syrup 120ml", brand: "calpol", price: 145 },
  { name: "Flagyl 400mg Tablets", brand: "flagyl", price: 560, form: "400" },
  { name: "GLUCOPHAGE 500MG TAB", brand: "glucophage", price: 400 },
  { name: "CONCOR 5MG TAB", brand: "concor", price: 400, form: "5" },
  { name: "CONCOR 2.5MG TAB", brand: "concor", price: 400, form: "2.5" },
  { name: "LOPRIN 75MG TAB", brand: "loprin", price: 400 },
  { name: "Brufen 400mg Tablets", brand: "brufen", price: 300, form: "400" },
];
const NUMBERS: Record<string, number> = { ek: 1, do: 2, teen: 3, char: 4, chaar: 4, panch: 5, paanch: 5, chay: 6, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, bara: 12, barah: 12, pandrah: 15, bees: 20, tees: 30 };
const UNITS: Record<string, string> = { dabbe: "box", dabba: "box", dibbe: "box", box: "box", boxes: "box", patte: "strip", patta: "strip", strip: "strip", strips: "strip", botal: "bottle", botalain: "bottle", bottle: "bottle", bottles: "bottle", pack: "pack" };
const FILLER = new Set(["bhai", "bhej", "do", "dein", "de", "aur", "and", "bhi", "please", "jaldi", "kal", "tak", "ka", "ke", "ki", "sir", "ji", "mg", "chahiye", "salam", "assalam"]);

function sim(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}

export type Read = { qty: number; unit: string; heard: string; choices: Product[]; key: string };

/** a tiny in-browser reader, for the preview only: quantities, pack words and look-alike brands (the real AI is in /app) */
export function readOrder(text: string): { lines: Read[]; ignored: string[] } {
  const lines: Read[] = [];
  const ignored: string[] = [];
  for (const seg of text.toLowerCase().split(/,|\baur\b|\band\b|\n|\+|;/)) {
    const toks = seg.match(/[a-z]+|\d+(?:\.\d+)?/g) ?? [];
    let qty = 0, unit = "", brand = "", heard = "", best = 0;
    const rest: string[] = [];
    for (const t of toks) {
      if (/^\d/.test(t) && !qty) qty = parseFloat(t);
      else if (NUMBERS[t] && !qty) qty = NUMBERS[t];
      else if (UNITS[t]) unit = UNITS[t];
      else {
        const s = Math.max(...CATALOGUE.map((p) => sim(t, p.brand)));
        if (s > best && s >= 0.7 && t.length >= 4) {
          best = s;
          brand = CATALOGUE.find((p) => sim(t, p.brand) === s)!.brand;
          heard = t;
        } else rest.push(t);
      }
    }
    if (!brand) {
      ignored.push(...toks.filter((t) => FILLER.has(t) || !/^\d/.test(t)));
      continue;
    }
    let choices = CATALOGUE.filter((p) => p.brand === brand);
    const hints = rest.concat(toks.filter((t) => /^\d/.test(t) && parseFloat(t) !== qty));
    const narrowed = choices.filter((p) => p.form && hints.some((h) => p.form === h || p.form!.startsWith(h) || sim(h, p.form!) > 0.8));
    if (narrowed.length) choices = narrowed;
    ignored.push(...rest.filter((t) => FILLER.has(t)));
    lines.push({ qty: qty || 1, unit: unit || "box", heard, choices, key: `${brand}-${lines.length}` });
  }
  return { lines, ignored: [...new Set(ignored)].slice(0, 8) };
}

