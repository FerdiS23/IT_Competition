import { PhoneCall } from "lucide-react";
import { KONTAK, nomorTelepon } from "@/lib/data";

const SEBUTKAN = ["Lokasi: nama jalan, RT/RW, dan patokan rumah", "Jumlah orang dan siapa yang butuh bantuan khusus", "Tinggi air saat ini dan apakah masih naik", "Nomor HP yang bisa dihubungi kembali"];

// Kontak yang nomornya belum diisi di lib/data.ts tidak ditampilkan
export default function KontakCard() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-6 lg:grid-cols-2 lg:items-start">
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
        {KONTAK.filter(nomorTelepon).map((k) => (
          <li key={k.nama} className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="min-w-0">
              <p className="text-lg font-bold text-slate-900">{k.nama}</p>
              <p className="mt-0.5 text-sm text-slate-600">{k.keterangan}</p>
            </div>
            <a href={`tel:${nomorTelepon(k)}`} aria-label={`Telepon ${k.nama}, ${k.nomor}`} className={`inline-flex min-h-[56px] shrink-0 items-center gap-2.5 rounded-xl px-6 text-xl font-bold transition-colors ${k.utama ? "bg-red-600 text-white hover:bg-red-700" : "border border-slate-300 text-slate-900 hover:bg-slate-50"}`}>
              <PhoneCall className="h-5 w-5" /> {k.nomor}
            </a>
          </li>
        ))}
      </ul>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Saat menelepon, sebutkan</h2>
        <ul className="mt-4 space-y-3">
          {SEBUTKAN.map((t) => (
            <li key={t} className="flex gap-3 text-base leading-snug text-slate-800">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-blue-700" /> {t}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
