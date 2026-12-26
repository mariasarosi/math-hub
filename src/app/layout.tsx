import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Jost, Mynerve, Newsreader } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"] });
const jost = Jost({ variable: "--font-jost", subsets: ["latin", "latin-ext"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin", "latin-ext"], axes: ["opsz"] });
const mynerve = Mynerve({ variable: "--font-mynerve", weight: "400", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "Math Hub · Meditații de matematică", template: "%s · Math Hub" },
  description: "Lecții, teste cronometrate, progres și ore video pentru Evaluarea Națională și Bacalaureat.",
};

export const viewport: Viewport = { themeColor: "#6b3037" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={`${hanken.variable} ${jost.variable} ${newsreader.variable} ${mynerve.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
