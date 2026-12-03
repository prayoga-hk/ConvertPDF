import type { Metadata } from "next";
import {
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Bagaimana ConvertNow menangani file Anda: tanpa upload, tanpa penyimpanan permanen, dan tanpa pelacakan.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Kebijakan privasi"
      title="Privasi adalah cara kerja kami."
      intro="ConvertNow dibuat dengan satu aturan sederhana: file Anda tetap milik Anda. Konversi berjalan di browser, bukan di server kami."
      updated="3 Desember 2026"
    >
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-[12px] leading-7 text-emerald-900">
        <p className="font-semibold">Ringkasan singkat</p>
        <p className="mt-1 text-emerald-800/85">
          Kami tidak mengunggah, menyimpan, atau membaca file Anda. Semua proses
          terjadi di memori browser. Hasil konversi dihapus setelah diunduh atau
          paling lama 15 menit, dan hilang sepenuhnya saat tab ditutup.
        </p>
      </div>

      <LegalSection title="1. Informasi yang tidak kami kumpulkan">
        <p>
          ConvertNow tidak meminta akun, email, nomor telepon, atau data identitas
          lainnya. Kami juga tidak mengumpulkan isi file, nama file, metadata
          dokumen, atau hasil konversi Anda.
        </p>
        <LegalList
          items={[
            "Tidak ada formulir pendaftaran atau login.",
            "Tidak ada upload file ke server ConvertNow.",
            "Tidak ada analitik yang membaca isi atau nama file.",
            "Tidak ada penjualan atau pembagian data pengguna.",
          ]}
        />
      </LegalSection>

      <LegalSection title="2. Cara file diproses">
        <p>
          Saat Anda memilih file, browser membaca file tersebut secara lokal.
          Konversi gambar memakai canvas browser, konversi PDF memakai PDF.js,
          dan konversi dokumen memakai pustaka yang dijalankan di perangkat Anda.
          Tidak ada permintaan jaringan yang membawa file Anda ke server.
        </p>
        <p>
          Karena pemrosesan bersifat lokal, hasil dan kecepatan konversi
          bergantung pada kemampuan perangkat serta browser yang Anda gunakan.
        </p>
      </LegalSection>

      <LegalSection title="3. Penyimpanan sementara dan penghapusan">
        <p>
          File asli dan hasil konversi hanya berada di memori tab browser. Hasil
          disimpan sementara sebagai blob untuk keperluan unduhan.
        </p>
        <LegalList
          items={[
            "Hasil dihapus dari memori segera setelah Anda menekan tombol unduh.",
            "Jika tidak diunduh, hasil kedaluwarsa otomatis maksimal 15 menit.",
            "Menutup atau memuat ulang tab menghapus seluruh file dan hasil.",
            "Tidak ada backup, arsip, atau salinan permanen di server kami.",
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Log dan analitik">
        <p>
          ConvertNow tidak memasang alat analitik pihak ketiga dan tidak mencatat
          aktivitas konversi. Penyedia hosting tempat situs ini disajikan dapat
          mencatat permintaan halaman standar (seperti alamat IP dan user agent)
          untuk keamanan dan operasional. Catatan tersebut tidak berisi file Anda
          dan tidak dapat digunakan untuk merekonstruksi konversi.
        </p>
      </LegalSection>

      <LegalSection title="5. Cookie dan penyimpanan lokal">
        <p>
          Kami tidak menggunakan cookie iklan atau cookie pelacakan. ConvertNow
          juga tidak menyimpan file atau preferensi konversi di localStorage
          maupun IndexedDB. Pengaturan tampilan situs tidak disimpan secara
          permanen.
        </p>
      </LegalSection>

      <LegalSection title="6. Layanan pihak ketiga">
        <p>
          Halaman ini memuat font dan aset dari domain yang sama. Tidak ada
          widget, pixel iklan, atau skrip analitik pihak ketiga yang dijalankan
          saat Anda menggunakan konverter.
        </p>
      </LegalSection>

      <LegalSection title="7. Keamanan">
        <p>
          Kami membatasi jenis file yang dapat dibuka dan menolak format
          executable atau script. Karena file diproses di browser, file tidak
          pernah berpindah jaringan dan tidak tersimpan di infrastruktur kami.
        </p>
      </LegalSection>

      <LegalSection title="8. Kontrol Anda">
        <p>
          Anda dapat menghapus file kapan saja dengan menekan tombol hapus atau
          menutup tab. Tidak ada data yang perlu dihapus dari akun karena kami
          tidak memiliki akun pengguna.
        </p>
      </LegalSection>

      <LegalSection title="9. Perubahan kebijakan">
        <p>
          Jika cara kerja ConvertNow berubah secara material, kebijakan ini akan
          diperbarui dan tanggal pembaruan di atas akan diubah. Kami menyarankan
          Anda memeriksa halaman ini secara berkala.
        </p>
      </LegalSection>

      <LegalSection title="10. Kontak">
        <p>
          Pertanyaan tentang privasi dapat dikirim ke{" "}
          <a
            href="mailto:halo@convertnow.app"
            className="font-semibold text-brand underline decoration-brand/30 underline-offset-4"
          >
            halo@convertnow.app
          </a>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
