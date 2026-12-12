import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Malayalam } from "next/font/google";
import { Toaster } from "sonner";
import ServiceWorker from "@/components/ServiceWorker";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const ml = Noto_Sans_Malayalam({ subsets: ["malayalam", "latin"], weight: ["400", "500", "600"], variable: "--font-ml", display: "swap" });

export const metadata: Metadata = { title: "പ്രിയപ്പെട്ട പുസ്തകങ്ങൾ", description: "Find any book on the shelf", icons: { apple: "/icon-192.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0a0a0a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ml.variable}`}>
      <body>{children}<Toaster position="top-center" /><ServiceWorker /></body>
    </html>
  );
}
