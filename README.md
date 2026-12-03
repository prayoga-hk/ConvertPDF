# ConvertNow

Konverter dokumen dan gambar yang berjalan sepenuhnya di browser. File tidak pernah diunggah ke server, tidak ada akun, dan hasil konversi dihapus dari memori setelah diunduh atau maksimal 15 menit.

## Fitur

- **Gambar** — JPG, PNG, WebP, GIF, BMP, TIFF → JPG, PNG, WebP, PDF.
- **PDF** — PDF → JPG, PNG, TXT (satu file hasil per halaman untuk gambar).
- **Dokumen** — DOCX, ODT → PDF, TXT.
- **Teks** — TXT → PDF.
- **Batch** — hingga 10 file, maksimal 25 MB per file.
- **Gabung gambar** — beberapa gambar menjadi satu PDF multi-halaman.
- **Validasi** — ekstensi/MIME, ukuran, jumlah file, dan penolakan format berbahaya.
- **Privasi** — tanpa upload, tanpa database, tanpa cookie analitik.
- **Auto-delete** — blob hasil dicabut setelah diunduh; hasil kedaluwarsa dalam 15 menit.
- **Aksesibilitas** — navigasi keyboard, label ARIA, progress bar, `aria-live`, dan layout mobile-first.

## Menjalankan

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

```bash
npm run lint
npm run build
npm start
```

## Arsitektur

```
app/
  page.tsx                 Landing page + konverter
  privacy/                 Kebijakan privasi
  terms/                   Syarat layanan
  layout.tsx               Metadata, font, header/footer
components/
  converter.tsx            State upload, konversi, unduh, expiry
  site-header.tsx
  site-footer.tsx
  legal-page.tsx
  icons.tsx
lib/convert/
  index.ts                 Dispatcher konversi + pesan error
  formats.ts               Deteksi tipe, target, validasi
  image.ts                 Canvas/PDF-lib untuk gambar
  pdf.ts                   PDF.js untuk render dan ekstraksi teks
  document.ts              Mammoth (DOCX), fflate (ODT), TXT
  text-pdf.ts              Layout teks ke PDF A4
public/
  pdf.worker.min.mjs       Worker PDF.js (disalin dari node_modules)
```

Semua pustaka berat (`pdf-lib`, `pdfjs-dist`, `mammoth`, `fflate`, `utif`) dimuat secara dinamis saat dibutuhkan. Worker PDF.js disajikan dari origin yang sama; tidak ada request ke CDN.

### Privasi

- File hanya berada di memori tab.
- Hasil disimpan sebagai blob URL sementara.
- URL blob dicabut setelah unduhan, saat kedaluwarsa, saat item dihapus, atau saat komponen dibongkar.
- Tidak ada endpoint API, database, atau object storage.
- Tidak ada log nama/isi file.

### Batasan

- Konversi DOCX/ODT memakai pemformatan dasar. Gambar tertanam, font khusus, dan layout kompleks dapat tampil lebih sederhana.
- TIFF hanya membaca halaman pertama.
- PDF hasil pindaian tidak dapat diubah menjadi TXT karena tidak memiliki lapisan teks.
- HEIC/HEIF, RTF, DOC lama, dan SVG belum didukung.
- PDF → DOCX belum termasuk dalam MVP.

## Deployment

Aplikasi adalah Next.js App Router tanpa backend. Deploy ke platform yang mendukung Next.js, lalu pastikan `public/pdf.worker.min.mjs` ikut terpasang. Atur `NEXT_PUBLIC_SITE_URL` bila domain produksi berbeda dari `https://convertnow.app` (dipakai untuk metadata, sitemap, dan robots).

## Lisensi

Kode aplikasi milik proyek ConvertNow. Pustaka pihak ketiga mengikuti lisensi masing-masing (PDF.js Apache-2.0, pdf-lib MIT, Mammoth BSD-2-Clause, fflate MIT, UTIF MIT).
