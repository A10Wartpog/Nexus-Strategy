import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import Header from "@/components/layout/Header";
import PageTransition from "@/components/motion/PageTransition";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { site } from "@/content/home";
import "lenis/dist/lenis.css";
import "./globals.css";

// latin-ext contains the Romanian ă, ș and ț
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ro" className={`${geist.variable} ${jetbrains.variable} antialiased`}>
      <body className="font-sans">
        <SmoothScroll />
        <Header />
        <main>{children}</main>
        <PageTransition />
      </body>
    </html>
  );
}
