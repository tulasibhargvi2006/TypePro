import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { TypeProProvider } from "@/context/TypeProContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingDecorations } from "@/components/PastelDecorations";
import { VerifiedBanner } from "@/components/VerifiedBanner";

export const metadata: Metadata = {
  title: "TypePro — Pastel Typing Speed Test & Arena",
  description:
    "Challenge your fingers, beat your records, race RoboType, and become a Typing Master with TypePro's playful pastel typing speed test.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen pastel-canvas antialiased selection:bg-[#E9DDFF] selection:text-[#5B21B6]">
        <TypeProProvider>
          <FloatingDecorations />
          <div className="relative z-10 flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-6 pb-8">
              <Suspense fallback={null}>
                <VerifiedBanner />
              </Suspense>
              {children}
            </main>
            <Footer />
          </div>
        </TypeProProvider>
      </body>
    </html>
  );
}
