import type { Metadata, Viewport } from "next";
import { Chilanka, Inter, Noto_Sans_Malayalam } from "next/font/google";
import { Toaster } from "sonner";
import ServiceWorker from "@/components/ServiceWorker";
import TextSize from "@/components/TextSize";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const ml = Noto_Sans_Malayalam({ subsets: ["malayalam", "latin"], weight: ["400", "500", "600"], variable: "--font-ml", display: "swap" });

const title = Chilanka({ subsets: ["malayalam", "latin"], weight: "400", variable: "--font-chilanka", display: "swap" });

export const metadata: Metadata = { title: "പ്രിയപ്പെട്ട പുസ്തകങ്ങൾ", description: "Find any book on the shelf", robots: { index: false, follow: false }, icons: { apple: "/apple-icon.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ml.variable} ${title.variable}`}>
      <body suppressHydrationWarning>{children}<Toaster position="top-center" /><ServiceWorker /><TextSize /></body>
    </html>
  );
}
