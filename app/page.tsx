import Link from "next/link";
import { Converter } from "@/components/converter";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Check,
  CheckCircle,
  FilePdf,
  FileText,
  ImageIcon,
  Layers,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UploadCloud,
  Zap,
} from "@/components/icons";

const STEPS = [
  {
    number: "01",
    title: "Pilih file",
    description:
      "Tarik & lepas, atau pilih dari perangkat. Bisa sampai 10 file sekaligus.",
    icon: UploadCloud,
  },
  {
    number: "02",
    title: "Tentukan format",
    description:
      "Jenis file terdeteksi otomatis. Pilih format tujuan yang tersedia.",
    icon: Layers,
  },
  {
    number: "03",
    title: "Konversi & unduh",
    description:
      "Hasil langsung tersedia. File dihapus dari memori setelah diunduh atau 15 menit.",
    icon: Sparkles,
  },
];

const IMAGE_INPUTS = ["JPG", "PNG", "WebP", "GIF", "BMP", "TIFF"];
const IMAGE_OUTPUTS = ["JPG", "PNG", "WebP", "PDF"];
const DOC_INPUTS = ["PDF", "DOCX", "ODT", "TXT"];
const DOC_OUTPUTS = ["PDF", "TXT", "JPG", "PNG"];

const FAQS = [
  {
    question: "Apakah file saya benar-benar tidak diunggah?",
    answer:
      "Benar. ConvertNow tidak memiliki endpoint upload. Semua konversi dijalankan di browser Anda menggunakan CPU dan memori perangkat. File tidak pernah dikirim ke server, dan kami tidak menyimpan salinannya.",
  },
  {
    question: "Format apa saja yang didukung?",
    answer:
      "Gambar: JPG, PNG, WebP, GIF, BMP, dan TIFF. Dokumen: PDF, DOCX, ODT, dan TXT. Hasil konversi tersedia dalam JPG, PNG, WebP, PDF, atau TXT sesuai jenis file asal.",
  },
  {
    question: "Apakah ada batas ukuran file?",
    answer:
      "Ya. Maksimal 25 MB per file dan 10 file dalam satu proses. Batas ini menjaga konversi tetap cepat dan tidak menghabiskan memori perangkat.",
  },
  {
    question: "Berapa lama hasil konversi tersedia?",
    answer:
      "Hasil disimpan sementara di memori tab ini. Setelah Anda mengunduhnya, file langsung dihapus dari memori. Jika tidak diunduh, hasil kedaluwarsa otomatis dalam 15 menit. Menutup tab juga menghapus semuanya.",
  },
  {
    question: "Apakah layout dokumen Word dipertahankan persis?",
    answer:
      "Konversi DOCX dan ODT dilakukan di browser dengan pemformatan dasar: judul, paragraf, daftar, kutipan, dan tabel. Layout kompleks, gambar tertanam, atau font khusus dapat tampil lebih sederhana. Untuk dokumen yang layout-nya kritis, gunakan PDF.",
  },
  {
    question: "Apakah perlu akun atau membayar?",
    answer:
      "Tidak. Tidak ada akun, langganan, atau watermark pada hasil konversi. Anda bisa langsung memakai semua fitur yang tersedia.",
  },
  {
    question: "Apakah bisa digunakan di ponsel?",
    answer:
      "Ya. Antarmuka dirancang mobile-first. Anda bisa memilih file dari galeri atau kamera, lalu mengunduh hasilnya langsung ke perangkat.",
  },
];

function FormatChip({ label }: { label: string }) {
  return (
    <span className="rounded-md border border-line bg-white px-2 py-1 text-[10px] font-semibold text-ink/70">
      {label}
    </span>
  );
}

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="hero-grid absolute inset-0" />
        <div
          aria-hidden="true"
          className="absolute -left-32 top-10 size-[380px] rounded-full bg-brand/[0.09] blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 top-48 size-[320px] rounded-full bg-[#d9f76e]/30 blur-[110px]"
        />

        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid lg:grid-cols-[1.02fr_1fr] lg:items-start lg:gap-12 lg:pb-24 lg:pt-16">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/75 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-muted shadow-sm backdrop-blur">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              100% diproses di browser
            </span>

            <h1 className="mt-5 text-[clamp(2.6rem,7.4vw,4.35rem)] font-semibold leading-[0.94] tracking-[-0.06em] text-ink">
              Konversi file,
              <br />
              <span className="font-serif font-normal italic tracking-[-0.035em] text-brand">
                tanpa upload.
              </span>
            </h1>

            <p className="mt-5 max-w-md text-[15px] leading-7 text-muted sm:text-base">
              Ubah gambar, PDF, Word, dan teks ke format yang Anda butuhkan.
              Cepat, gratis, dan file Anda tidak pernah meninggalkan perangkat.
            </p>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-[11px] font-medium text-ink/70">
              <li className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-600" />
                Tanpa akun
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-600" />
                Tanpa watermark
              </li>
              <li className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-600" />
                Hapus otomatis
              </li>
            </ul>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-3 border-t border-line pt-5">
              <div>
                <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                  Upload
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  0 byte
                </dd>
              </div>
              <div>
                <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                  Batch
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  10 file
                </dd>
              </div>
              <div>
                <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                  Per file
                </dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-ink">
                  25 MB
                </dd>
              </div>
            </dl>

            <div className="mt-8 hidden items-center gap-3 lg:flex">
              <div className="flex -space-x-2">
                {[ImageIcon, FilePdf, FileText].map((Icon, index) => (
                  <span
                    key={index}
                    className="grid size-8 place-items-center rounded-full border-2 border-paper bg-white text-brand shadow-sm"
                  >
                    <Icon className="size-3.5" />
                  </span>
                ))}
              </div>
              <p className="text-[10px] leading-4 text-muted">
                Gambar, dokumen, dan teks.
                <br />
                Satu alat, tanpa ribet.
              </p>
            </div>
          </div>

          <div className="mt-9 lg:mt-0">
            <Converter />
          </div>
        </div>
      </section>

      <div className="border-y border-line bg-white/55">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-5 py-3.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted/80 sm:px-6">
          <span className="text-muted/55">Didukung</span>
          {["PDF", "DOCX", "JPG", "PNG", "WebP", "GIF", "BMP", "TIFF", "ODT", "TXT"].map(
            (format) => (
              <span key={format} className="flex items-center gap-2">
                <span className="size-0.5 rounded-full bg-muted/40" />
                {format}
              </span>
            ),
          )}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
            Kenapa ConvertNow
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-[1.05] tracking-[-0.04em] text-ink sm:text-[2.6rem]">
            Privasi bukan fitur tambahan.
            <br />
            <span className="font-serif font-normal italic text-brand">
              Ini cara kerjanya.
            </span>
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <article className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-[0_25px_50px_-30px_rgba(11,16,32,0.6)]">
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 size-40 rounded-full border border-white/10"
            />
            <span className="grid size-10 place-items-center rounded-xl bg-[#c9f56a] text-ink">
              <ShieldCheck className="size-5" />
            </span>
            <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em]">
              File tidak ke mana-mana
            </h3>
            <p className="mt-2 text-[12px] leading-6 text-white/65">
              Konversi berjalan di browser memakai CPU perangkat Anda. Tidak ada
              upload, antrean server, atau salinan file di database.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[9px] font-semibold text-white/75">
              <Lock className="size-3 text-[#c9f56a]" />
              Local-first by design
            </span>
          </article>

          <article className="rounded-3xl border border-line bg-white p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand">
              <Zap className="size-5" />
            </span>
            <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em] text-ink">
              Selesai dalam hitungan detik
            </h3>
            <p className="mt-2 text-[12px] leading-6 text-muted">
              Tanpa perjalanan bolak-balik ke server. Konversi gambar biasanya
              selesai di bawah 5 detik, langsung di tab yang sama.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#f4f6ee] px-2.5 py-1 text-[9px] font-semibold text-ink/60">
              <Sparkles className="size-3 text-brand" />
              Instan & tanpa antre
            </span>
          </article>

          <article className="rounded-3xl border border-line bg-white p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-amber-50 text-amber-700">
              <Smartphone className="size-5" />
            </span>
            <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em] text-ink">
              Nyaman di ponsel
            </h3>
            <p className="mt-2 text-[12px] leading-6 text-muted">
              Antarmuka sentuh yang lega, pemilih galeri atau kamera, dan tombol
              unduh yang mudah dijangkau. Tanpa perlu memasang aplikasi.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-semibold text-amber-800">
              <Camera className="size-3" />
              Galeri & kamera
            </span>
          </article>
        </div>
      </section>

      <section
        id="cara-kerja"
        className="border-y border-line bg-[#f1efe8]/70"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
                Cara kerja
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-[2.4rem]">
                Tiga langkah, tanpa akun.
              </h2>
            </div>
            <p className="max-w-xs text-[11px] leading-5 text-muted">
              Dari file mentah sampai siap diunduh — semuanya di satu halaman,
              tanpa registrasi atau instalasi.
            </p>
          </div>

          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li
                  key={step.number}
                  className="group relative rounded-2xl border border-line bg-white p-5 transition hover:border-brand/30 hover:shadow-[0_18px_40px_-30px_rgba(11,16,32,0.4)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-9 place-items-center rounded-lg bg-[#f4f6ee] text-brand">
                      <Icon className="size-4" />
                    </span>
                    <span className="font-mono text-[9px] font-semibold tracking-[0.12em] text-muted/45">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[15px] font-semibold tracking-[-0.02em] text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-5 text-muted">
                    {step.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section id="format" className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
            Format
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-[2.4rem]">
            Format yang sering Anda pakai.
          </h2>
          <p className="mt-3 text-[12px] leading-6 text-muted">
            Semua konversi berikut berjalan di browser. Pilih file, tentukan
            tujuan, lalu unduh.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <article className="rounded-3xl border border-line bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-blue-50 text-brand">
                <ImageIcon className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
                  Gambar
                </h3>
                <p className="text-[10px] text-muted">
                  Foto, screenshot, dan aset desain
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted/60">
                  Masuk
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {IMAGE_INPUTS.map((format) => (
                    <FormatChip key={format} label={format} />
                  ))}
                </div>
              </div>
              <ArrowRight className="mx-auto hidden size-4 rotate-0 text-muted/40 sm:block" />
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted/60">
                  Keluar
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {IMAGE_OUTPUTS.map((format) => (
                    <span
                      key={format}
                      className="rounded-md border border-brand/15 bg-brand/[0.06] px-2 py-1 text-[10px] font-semibold text-brand"
                    >
                      {format}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-line pt-4 text-[10px] leading-5 text-muted">
              Termasuk <strong className="font-semibold text-ink/75">gabung banyak gambar jadi satu PDF</strong>{" "}
              dengan satu halaman per gambar. TIFF dibaca halaman pertamanya.
            </p>
          </article>

          <article className="rounded-3xl border border-line bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-rose-50 text-rose-600">
                <FilePdf className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-semibold tracking-[-0.02em] text-ink">
                  Dokumen
                </h3>
                <p className="text-[10px] text-muted">
                  Dokumen kerja, tugas, dan administrasi
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted/60">
                  Masuk
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DOC_INPUTS.map((format) => (
                    <FormatChip key={format} label={format} />
                  ))}
                </div>
              </div>
              <ArrowRight className="mx-auto hidden size-4 text-muted/40 sm:block" />
              <div>
                <p className="text-[8px] font-bold uppercase tracking-[0.18em] text-muted/60">
                  Keluar
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {DOC_OUTPUTS.map((format) => (
                    <span
                      key={format}
                      className="rounded-md border border-brand/15 bg-brand/[0.06] px-2 py-1 text-[10px] font-semibold text-brand"
                    >
                      {format}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-5 border-t border-line pt-4 text-[10px] leading-5 text-muted">
              PDF ke gambar menghasilkan satu file per halaman. DOCX dan ODT
              memakai pemformatan dasar; layout yang sangat kompleks dapat
              tampil lebih sederhana.
            </p>
          </article>
        </div>

        <p className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-muted/80">
          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted/50" />
          Belum didukung: HEIC/HEIF, RTF, DOC lama, dan SVG. Format ini sengaja
          ditunda sampai dukungan browser dan keamanannya stabil.
        </p>
      </section>

      <section id="privasi" className="mx-auto max-w-6xl px-5 pb-16 sm:px-6 sm:pb-20">
        <div className="relative overflow-hidden rounded-[32px] bg-ink px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-12">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />
          <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/70">
                <Lock className="size-3 text-[#c9f56a]" />
                Privasi-first
              </span>
              <h2 className="mt-5 max-w-lg text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[2.5rem]">
                File Anda tidak pernah meninggalkan perangkat.
              </h2>
              <p className="mt-4 max-w-md text-[12px] leading-6 text-white/65">
                Tidak ada upload, database, atau penyimpanan permanen. Hasil
                konversi hanya hidup di memori tab ini, lalu dihapus setelah
                diunduh atau maksimal 15 menit.
              </p>

              <ul className="mt-6 grid gap-2.5 text-[11px] text-white/75 sm:grid-cols-2">
                {[
                  "Tanpa akun & pelacakan",
                  "Tanpa cookie analitik",
                  "Hasil dihapus otomatis",
                  "Tidak ada salinan di server",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle className="size-3.5 shrink-0 text-[#c9f56a]" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/privacy"
                className="mt-7 inline-flex items-center gap-1.5 text-[11px] font-semibold text-white underline decoration-white/30 underline-offset-4 transition hover:text-[#c9f56a]"
              >
                Baca kebijakan privasi
                <ArrowUpRight className="size-3.5" />
              </Link>
            </div>

            <div className="relative">
              <div className="mx-auto max-w-[300px] rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur">
                <div className="flex items-center justify-between px-1 pb-2.5">
                  <span className="flex items-center gap-1.5 text-[9px] font-semibold text-white/60">
                    <Lock className="size-3 text-[#c9f56a]" />
                    Hanya di perangkat ini
                  </span>
                  <span className="size-1.5 rounded-full bg-[#c9f56a]" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] p-2.5">
                    <span className="grid size-8 place-items-center rounded-lg bg-rose-400/15 text-[8px] font-bold text-rose-200">
                      PDF
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="h-1.5 w-24 rounded-full bg-white/30" />
                      <div className="mt-1.5 h-1 w-14 rounded-full bg-white/15" />
                    </div>
                    <ArrowRight className="size-3.5 text-white/35" />
                    <span className="grid size-8 place-items-center rounded-lg bg-[#c9f56a] text-[8px] font-bold text-ink">
                      JPG
                    </span>
                  </div>

                  <div className="rounded-xl border border-dashed border-white/15 p-3">
                    <div className="flex items-center gap-2 text-[9px] text-white/60">
                      <span className="grid size-6 place-items-center rounded-md bg-white/10">
                        <ImageIcon className="size-3" />
                      </span>
                      foto-liburan.jpg
                      <Check className="ml-auto size-3.5 text-[#c9f56a]" />
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-full rounded-full bg-[#c9f56a]" />
                    </div>
                  </div>

                  <p className="px-1 pt-0.5 text-[8px] leading-4 text-white/35">
                    Tidak ada file yang dikirim ke server. Tidak ada data yang
                    tersisa setelah tab ditutup.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="border-t border-line bg-white/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
              Pertanyaan umum
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink sm:text-[2.3rem]">
              Masih ada yang ingin diketahui?
            </h2>
            <p className="mt-3 max-w-xs text-[11px] leading-5 text-muted">
              Jawaban singkat tentang privasi, format, dan cara kerja
              ConvertNow.
            </p>
            <a
              href="mailto:halo@convertnow.app"
              className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand underline decoration-brand/30 underline-offset-4"
            >
              Kirim pertanyaan
              <ArrowUpRight className="size-3.5" />
            </a>
          </div>

          <div className="divide-y divide-line rounded-2xl border border-line bg-white">
            {FAQS.map((item) => (
              <details key={item.question} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[12px] font-semibold text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line text-muted transition group-open:rotate-45 group-open:border-brand group-open:text-brand">
                    <svg
                      viewBox="0 0 24 24"
                      className="size-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="pb-4 pr-8 text-[11px] leading-6 text-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.03em] text-ink">
              Siap mengubah file?
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              Tanpa daftar, tanpa upload. Langsung dari browser Anda.
            </p>
          </div>
          <a
            href="#konverter"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-[12px] font-semibold text-white transition hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
          >
            Mulai konversi
            <ArrowRight className="size-4" />
          </a>
        </div>
      </section>
    </>
  );
}
