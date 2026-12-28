import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import FormJemput from "@/components/FormJemput";
import JemputSaya from "@/components/JemputSaya";
import CariKodeLacak from "@/components/CariKodeLacak";
import KontakRingkas from "@/components/KontakRingkas";

export const metadata: Metadata = { title: "Jemput Evakuasi · SiagaGenang" };

const LANGKAH = [
  "Tandai lokasi dan tulis patokan rumah yang mudah dikenali.",
  "Isi jumlah orang dan kondisi khusus agar tim membawa bantuan yang tepat.",
  "Kirim, lalu simpan kode lacak untuk memantau status jemputan.",
];

export default function Halaman() {
  return (
    <>
      <PageHeader
        judul="Jemput Evakuasi"
        deskripsi="Minta jemput tim evakuasi untuk warga yang terjebak dan tidak bisa keluar rumah. Tidak perlu login, isi secukupnya, kirim secepatnya."
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0 space-y-5">
          <JemputSaya />
          <FormJemput />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-base font-bold text-slate-900">Cara minta jemput</h2>
            <ol className="mt-3 space-y-2.5">
              {LANGKAH.map((l, i) => (
                <li key={l} className="flex gap-2.5 text-sm text-slate-700">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-900">{i + 1}</span>
                  {l}
                </li>
              ))}
            </ol>
          </section>
          <CariKodeLacak />
          <KontakRingkas />
        </aside>
      </div>
    </>
  );
}
