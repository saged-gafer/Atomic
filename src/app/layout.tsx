import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import AdhkarService from "@/components/AdhkarService";
import { CursorGlow } from "@/components/ui/CursorGlow";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ATOMIC | The Global Standard in Learning",
  description: "Experience the next generation of study planning with AI-driven insights, liquid glass aesthetics, and premium productivity tools.",
  manifest: "/manifest.json",
  keywords: ["study planner", "AI learning", "productivity", "student tools", "liquid glass", "ATOMIC"],
  authors: [{ name: "Saged gafer" }],
  openGraph: {
    title: "ATOMIC | The Global Standard in Learning",
    description: "Next-gen study planning with AI insights and premium design.",
    type: "website",
    locale: "en_US",
    siteName: "ATOMIC",
  },
  twitter: {
    card: "summary_large_image",
    title: "ATOMIC | The Global Standard in Learning",
    description: "Next-gen study planning with AI insights and premium design.",
  },
  robots: {
    index: true,
    follow: true,
  }
};

export const viewport: Viewport = {
  themeColor: "#020617",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground selection:bg-primary/30`}>
        <div className="liquid-bg">
          <div className="liquid-blob w-[600px] h-[600px] bg-primary/20 top-[-10%] left-[-10%] animation-delay-0" />
          <div className="liquid-blob w-[500px] h-[500px] bg-secondary/20 bottom-[-5%] right-[-5%] animation-delay-2000" />
          <div className="liquid-blob w-[400px] h-[400px] bg-accent/20 top-[40%] left-[30%] animation-delay-4000" />
        </div>

        <CursorGlow />

        <AppProvider>
          <div className="relative z-10 min-h-screen flex flex-col page-transition-wrapper">
            {children}
          </div>
          <AdhkarService />
        </AppProvider>
      </body>
    </html>
  );
}
