import { Gauge, LifeBuoy, Megaphone, Tent } from "lucide-react";

const ITEM = [
  { ikon: Gauge, judul: "Pantau Sungai", teks: "Status air diperbarui petugas RT/RW secara berkala." },
  { ikon: LifeBuoy, judul: "Minta Jemput", teks: "Untuk warga yang terjebak dan tidak bisa keluar rumah." },
  { ikon: Megaphone, judul: "Lapor Genangan", teks: "Bantu tetangga dengan kabar terkini di sekitarmu." },
  { ikon: Tent, judul: "Cari Posko", teks: "Lihat posko terdekat dan sisa tempatnya." },
];

export default function Capabilities() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 sm:grid-cols-4 sm:p-5">
      {ITEM.map(({ ikon: Ikon, judul, teks }) => (
        <div key={judul} className="text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full text-sky-200 ring-1 ring-white/20">
            <Ikon className="h-5 w-5" />
          </span>
          <p className="mt-2.5 text-sm font-semibold text-white">{judul}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">{teks}</p>
        </div>
      ))}
    </div>
  );
}
