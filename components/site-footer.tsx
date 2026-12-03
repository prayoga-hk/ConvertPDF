import Link from "next/link";
import { Lock, LogoMark } from "./icons";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-[#f1efe8]">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LogoMark className="grid size-9 place-items-center rounded-xl bg-ink text-white" />
              <span className="text-[17px] font-semibold tracking-[-0.03em] text-ink">
                Convert<span className="text-brand">Now</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted">
              Konverter file yang menghormati privasi. Semua proses berjalan di
              perangkat Anda — tanpa upload, tanpa akun, tanpa jejak.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[11px] font-medium text-muted">
              <Lock className="size-3.5 text-emerald-600" />
              File tidak pernah meninggalkan browser
            </span>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/80">
              Produk
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink/75">
              <li>
                <Link href="/#konverter" className="transition-colors hover:text-brand">
                  Konverter
                </Link>
              </li>
              <li>
                <Link href="/#format" className="transition-colors hover:text-brand">
                  Format didukung
                </Link>
              </li>
              <li>
                <Link href="/#cara-kerja" className="transition-colors hover:text-brand">
                  Cara kerja
                </Link>
              </li>
              <li>
                <Link href="/#faq" className="transition-colors hover:text-brand">
                  Pertanyaan umum
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted/80">
              Legal
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-ink/75">
              <li>
                <Link href="/privacy" className="transition-colors hover:text-brand">
                  Kebijakan privasi
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-brand">
                  Syarat layanan
                </Link>
              </li>
              <li>
                <a href="mailto:halo@convertnow.app" className="transition-colors hover:text-brand">
                  halo@convertnow.app
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ConvertNow. Dibuat untuk privasi.</p>
          <p>Semua konversi berjalan lokal. Tidak ada file yang disimpan permanen.</p>
        </div>
      </div>
    </footer>
  );
}
