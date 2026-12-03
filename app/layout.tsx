import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://convertnow.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ConvertNow — Konversi file tanpa upload",
    template: "%s · ConvertNow",
  },
  description:
    "Konversi gambar, PDF, DOCX, ODT, dan teks langsung di browser. Gratis, cepat, tanpa akun, dan file Anda tidak pernah diunggah ke server.",
  applicationName: "ConvertNow",
  keywords: [
    "konversi file",
    "konversi gambar",
    "pdf ke jpg",
    "jpg ke pdf",
    "docx ke pdf",
    "konverter online",
    "tanpa upload",
  ],
  authors: [{ name: "ConvertNow" }],
  creator: "ConvertNow",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "ConvertNow",
    title: "ConvertNow — Konversi file tanpa upload",
    description:
      "Konversi gambar, PDF, DOCX, ODT, dan teks langsung di browser. File tidak pernah meninggalkan perangkat Anda.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ConvertNow — Konversi file tanpa upload",
    description:
      "Konversi gambar, PDF, DOCX, ODT, dan teks langsung di browser. Gratis dan privasi-first.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f5ef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#konverter"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Lompat ke konverter
        </a>
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
