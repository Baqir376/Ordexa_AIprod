import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Nastaliq_Urdu } from "next/font/google";

import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const nastaliq = Noto_Nastaliq_Urdu({ variable: "--font-nastaliq", subsets: ["arabic"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: "Ordexa · WhatsApp orders to approved bills",
  description:
    "AI order desk and ERP for Pakistani medicine distributors. WhatsApp texts, Urdu voice notes and photos of handwritten lists become draft bills that a person approves.",
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/app-icon.svg` },
};

export const viewport: Viewport = { themeColor: "#0f1016" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${nastaliq.variable} antialiased`}>
      <body className="grain bg-ink text-paper">{children}</body>
    </html>
  );
}
