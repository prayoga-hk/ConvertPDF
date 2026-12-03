import Link from "next/link";
import { ArrowUpRight, Lock, LogoMark } from "./icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          aria-label="ConvertNow — beranda"
        >
          <LogoMark className="relative grid size-9 place-items-center rounded-xl bg-ink text-white shadow-[0_5px_14px_-6px_rgba(11,16,32,0.6)] transition-transform duration-200 group-hover:-rotate-3" />
          <span className="text-[17px] font-semibold tracking-[-0.03em] text-ink">
            Convert<span className="text-brand">Now</span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-8 text-[13px] font-medium text-muted md:flex"
        >
          <Link href="/#konverter" className="transition-colors hover:text-ink">
            Konverter
          </Link>
          <Link href="/#cara-kerja" className="transition-colors hover:text-ink">
            Cara kerja
          </Link>
          <Link href="/#format" className="transition-colors hover:text-ink">
            Format
          </Link>
          <Link href="/#privasi" className="transition-colors hover:text-ink">
            Privasi
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-muted sm:inline-flex">
            <Lock className="size-3.5 text-emerald-600" />
            Tanpa upload
          </span>
          <Link
            href="/#konverter"
            className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-ink px-3 text-[11px] font-semibold text-white transition hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 sm:gap-1.5 sm:px-4 sm:text-[12px]"
          >
            Mulai konversi
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
