import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { ToastProvider } from "@/components/ui/toast";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "GrabX — Production-Grade All-in-One Media Downloader",
  description:
    "Fast, private, and beautiful video, audio, image, and profile picture downloader for YouTube, Instagram, Facebook, Pinterest, and X.",
  keywords: [
    "video downloader",
    "youtube downloader",
    "instagram reel download",
    "facebook video",
    "x twitter video download",
    "pinterest download",
    "mp4",
    "mp3 converter",
  ],
  authors: [{ name: "GrabX Team" }],
  openGraph: {
    title: "GrabX — Download anything. Beautifully.",
    description:
      "All-in-one media downloader with zero ads, high speeds, and instant quality selection.",
    type: "website",
    siteName: "GrabX",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#090d16" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans flex flex-col min-h-screen`}>
        <Providers>
          <ToastProvider>
            <Header />
            <main className="flex-1 flex flex-col items-center">{children}</main>
            <Footer />
          </ToastProvider>
        </Providers>
      </body>
    </html>
  );
}
