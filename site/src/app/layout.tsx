import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat, DM_Sans, Fraunces, Geist, Geist_Mono, Instrument_Serif, Noto_Nastaliq_Urdu, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "WONK", "opsz"], style: ["normal", "italic"] });
const dmSans = DM_Sans({ variable: "--font-dmsans", subsets: ["latin"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"], axes: ["wdth"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["italic", "normal"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Ordexa · WhatsApp orders to approved bills",
  description:
    "AI order desk and ERP for Pakistani medicine distributors. WhatsApp texts, Urdu voice notes and photos of handwritten lists become draft bills that a person approves.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/app-icon.svg` },
};

export const viewport: Viewport = { themeColor: "#f3eee3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${fraunces.variable} ${dmSans.variable} ${caveat.variable} ${jakarta.variable} ${geistMono.variable} ${bricolage.variable} ${instrument.variable} ${nastaliq.variable} antialiased`}
    >
      <body className="grain bg-paper text-ink">{children}</body>
    </html>
  );
}
