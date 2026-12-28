import type { Metadata, Viewport } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";
import AppShell from "@/components/AppShell";

export const metadata: Metadata = {
  title: "SiagaGenang · Siaga Banjir Kodam III dan Buka Mata",
  description:
    "Cek apakah jalanmu tergenang, cari posko pengungsian, dan minta jemput evakuasi saat banjir di BTN Kodam III dan Perumahan Buka Mata, Makassar.",
};

export const viewport: Viewport = {
  themeColor: "#0a2440",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="font-sans text-slate-900 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
