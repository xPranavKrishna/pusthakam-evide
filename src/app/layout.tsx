import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Malayalam } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const ml = Noto_Sans_Malayalam({ subsets: ["malayalam", "latin"], weight: ["400", "500", "600"], variable: "--font-ml", display: "swap" });

export const metadata: Metadata = { title: "Our Library", description: "Find any book on the shelf" };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${ml.variable}`}>
      <body>{children}<Toaster position="top-center" /></body>
    </html>
  );
}
