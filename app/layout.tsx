import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "PromptCraft — Tvorba dokonalých AI promptů",
  description:
    "Proměň vágní nápady ve výkonné, strukturované AI prompty. Získej mimořádné výsledky z ChatGPT, Claude, Gemini nebo jakéhokoliv AI modelu.",
  keywords: "prompt engineering, AI prompty, ChatGPT prompty, Claude prompty, tvorba promptů",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
