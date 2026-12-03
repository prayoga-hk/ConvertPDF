import Link from "next/link";
import { ArrowRight, LogoMark } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-70" />
      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center sm:py-32">
        <LogoMark className="grid size-12 place-items-center rounded-2xl bg-ink text-white" />
        <p className="mt-7 text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
          404
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
          Halaman tidak ditemukan.
        </h1>
        <p className="mt-4 max-w-sm text-[12px] leading-6 text-muted">
          Tautan yang Anda buka mungkin sudah dipindahkan. Kembali ke beranda
          untuk mulai mengonversi file.
        </p>
        <Link
          href="/"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[12px] font-semibold text-white transition hover:bg-brand"
        >
          Kembali ke beranda
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
