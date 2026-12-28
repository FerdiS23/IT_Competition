// Fakta dari berita, BUKAN data simulasi. Jangan ubah angkanya tanpa mengecek sumber.
const FAKTA = [
  {
    angka: "356 jiwa",
    teks: "dari 97 keluarga di Katimbang mengungsi akibat banjir, menurut data BPBD Makassar 11 Januari 2026.",
    sumber: "detikSulsel, 13 Januari 2026",
    url: "https://www.detik.com/sulsel/makassar/d-8304481/kapan-berakhir-derita-korban-banjir-kronis-di-katimbang-makassar",
  },
  {
    angka: "Setinggi leher",
    teks: "Tim SAR melaporkan air di bagian dalam BTN Kodam III mencapai leher orang dewasa pada Februari 2026.",
    sumber: "detikSulsel, 25 Februari 2026",
    url: "https://www.detik.com/sulsel/makassar/d-8372089/100-warga-btn-kodam-iii-makassar-terpaksa-mengungsi-akibat-banjir",
  },
  {
    angka: "10 sampai 30 cm",
    teks: "Beda kedalaman air antarlorong Kotipa pada pagi yang sama, 24 Februari 2026. Tiap lorong perlu ditangani berbeda.",
    sumber: "KabarMakassar, 24 Februari 2026",
    url: "https://www.kabarmakassar.com/news/banjir-di-katimbang-akses-jalan-ke-kodam-iii-tidak-bisa-dilalui",
  },
  {
    angka: "25 sampai 45 cm",
    teks: "Tinggi air di Perumahan Bukka Mata, RT 03 sampai 05 RW 04 Paccerakkang, pada 25 Februari 2026.",
    sumber: "Rakyat Sulsel, 25 Februari 2026",
    url: "https://rakyatsulsel.fajar.co.id/2026/02/25/dua-kelurahan-di-biringkanaya-terdampak-banjir-parah-ratusan-warga-harus-mengungsi/",
  },
];

export default function MengapaSiagaGenang() {
  return (
    <section className="py-4">
      <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">Mengapa SiagaGenang?</h2>
      <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-slate-700">
        Air di Katimbang dan Paccerakkang tidak datang serentak. SiagaGenang membantu RT/RW mencatat lorong yang kena air duluan dan warga yang paling rentan,
        supaya mereka dijemput lebih dulu.
      </p>
      <dl className="mt-7 grid gap-7 sm:grid-cols-2 sm:gap-8 xl:grid-cols-4">
        {FAKTA.map((f) => (
          <div key={f.angka} className="border-t-2 border-slate-900 pt-4">
            <dt className="text-2xl font-extrabold text-slate-900">{f.angka}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {f.teks}
              <a href={f.url} target="_blank" rel="noreferrer" className="mt-2 block w-fit font-semibold text-blue-700 underline underline-offset-4">
                {f.sumber}
              </a>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm text-slate-600">Empat fakta ini dari berita. Angka lain di situs ini adalah data simulasi.</p>
    </section>
  );
}
