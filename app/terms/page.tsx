import type { Metadata } from "next";
import {
  LegalList,
  LegalPage,
  LegalSection,
} from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Syarat Layanan",
  description:
    "Syarat penggunaan ConvertNow, konverter file berbasis browser yang menghormati privasi.",
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Syarat layanan"
      title="Aturan main yang jelas."
      intro="Dengan menggunakan ConvertNow, Anda setuju dengan syarat berikut. Kami berusaha membuat konverter yang sederhana, aman, dan jujur tentang kemampuannya."
      updated="3 Desember 2026"
    >
      <LegalSection title="1. Penggunaan layanan">
        <p>
          ConvertNow adalah alat konversi file berbasis browser yang disediakan
          gratis. Anda boleh menggunakan layanan ini untuk keperluan pribadi
          maupun pekerjaan, selama penggunaan tersebut sah dan tidak merugikan
          pihak lain.
        </p>
      </LegalSection>

      <LegalSection title="2. Batasan dan kemampuan">
        <LegalList
          items={[
            "Ukuran maksimum 25 MB per file dan 10 file per proses.",
            "Format yang didukung dapat berubah sewaktu-waktu.",
            "Konversi dokumen memakai pemformatan dasar; layout kompleks dapat tampil berbeda.",
            "Hasil konversi bergantung pada browser dan perangkat Anda.",
            "Layanan dapat dihentikan atau diubah tanpa pemberitahuan sebelumnya.",
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Penggunaan yang dilarang">
        <p>Anda tidak boleh menggunakan ConvertNow untuk:</p>
        <LegalList
          items={[
            "Memproses file yang melanggar hak cipta atau hak milik orang lain.",
            "Menyebarkan malware, kode berbahaya, atau konten ilegal.",
            "Mencoba mengganggu, membebani, atau mengeksploitasi layanan.",
            "Mengklaim hasil karya pihak lain sebagai milik Anda tanpa izin.",
          ]}
        />
        <p>
          Anda bertanggung jawab penuh atas file yang Anda konversi dan cara Anda
          menggunakan hasilnya.
        </p>
      </LegalSection>

      <LegalSection title="4. Hak atas file">
        <p>
          Anda tetap memiliki seluruh hak atas file yang Anda proses. Kami tidak
          mengklaim kepemilikan atas file asli maupun hasil konversi. Karena file
          diproses secara lokal, kami tidak memiliki akses atau salinan apa pun.
        </p>
      </LegalSection>

      <LegalSection title="5. Tidak ada jaminan">
        <p>
          Layanan disediakan &ldquo;sebagaimana adanya&rdquo; tanpa jaminan, baik
          tersurat maupun tersirat. Kami tidak menjamin bahwa setiap file akan
          berhasil dikonversi, bahwa hasilnya bebas kesalahan, atau bahwa layanan
          akan selalu tersedia tanpa gangguan.
        </p>
        <p>
          Selalu simpan salinan file asli. Jangan jadikan hasil konversi sebagai
          satu-satunya salinan untuk dokumen penting.
        </p>
      </LegalSection>

      <LegalSection title="6. Batasan tanggung jawab">
        <p>
          Sepanjang diizinkan hukum yang berlaku, ConvertNow tidak bertanggung
          jawab atas kerugian langsung maupun tidak langsung yang timbul dari
          penggunaan atau ketidakmampuan menggunakan layanan, termasuk kehilangan
          data atau kerusakan file.
        </p>
      </LegalSection>

      <LegalSection title="7. Kekayaan intelektual">
        <p>
          Nama, tampilan, dan materi ConvertNow dilindungi hukum yang berlaku.
          Pustaka pihak ketiga yang digunakan tetap tunduk pada lisensi
          masing-masing. Anda tidak boleh menyalin atau mendistribusikan bagian
          layanan tanpa izin, kecuali diizinkan oleh lisensi terkait.
        </p>
      </LegalSection>

      <LegalSection title="8. Perubahan syarat">
        <p>
          Kami dapat memperbarui syarat ini dari waktu ke waktu. Versi terbaru
          selalu tersedia di halaman ini dengan tanggal pembaruan. Dengan terus
          menggunakan layanan setelah perubahan, Anda dianggap menyetujui syarat
          yang diperbarui.
        </p>
      </LegalSection>

      <LegalSection title="9. Hukum yang berlaku">
        <p>
          Syarat ini ditafsirkan sesuai hukum yang berlaku di Indonesia. Setiap
          perselisihan akan diselesaikan melalui musyawarah terlebih dahulu.
        </p>
      </LegalSection>

      <LegalSection title="10. Kontak">
        <p>
          Pertanyaan tentang syarat layanan dapat dikirim ke{" "}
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
