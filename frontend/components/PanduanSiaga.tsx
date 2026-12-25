import { CircleCheck } from "lucide-react";
import { STATUS, URUTAN_STATUS, type StatusSungai } from "@/lib/status";
import { STATUS_UTAMA } from "@/lib/data";

const PANDUAN: Record<StatusSungai, string[]> = {
  normal: [
    "Pantau informasi dari RT/RW",
    "Bersihkan saluran air di sekitar rumah",
    "Simpan nomor kontak penting",
  ],
  waspada: [
    "Siapkan tas siaga: dokumen, obat, senter, pakaian",
    "Isi daya HP dan power bank",
    "Pindahkan barang berharga ke tempat tinggi",
  ],
  siaga: [
    "Dahulukan lansia, anak, ibu hamil, dan penyandang disabilitas",
    "Matikan listrik dari MCB jika aman dilakukan",
    "Cek posko terdekat yang masih punya tempat",
  ],
  awas: [
    "Segera menuju posko terdekat",
    "Jika terjebak, minta jemput evakuasi",
    "Jauhi arus air dan kabel listrik",
  ],
};

const GARIS_ATAS: Record<StatusSungai, string> = {
  normal: "border-t-emerald-500",
  waspada: "border-t-amber-400",
  siaga: "border-t-orange-500",
  awas: "border-t-red-600",
};

export default function PanduanSiaga() {
  return (
    <section id="panduan" className="mt-10">
      <h2 className="text-xl font-extrabold text-white sm:text-2xl">Apa yang harus dilakukan?</h2>
      <p className="mt-1 text-[15px] text-slate-300">Panduan singkat untuk setiap status ketinggian air sungai.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {URUTAN_STATUS.map((s) => {
          const info = STATUS[s];
          const sekarang = s === STATUS_UTAMA;
          return (
            <article
              key={s}
              className={`relative rounded-2xl border-t-4 bg-white p-5 shadow-xl shadow-navy-950/20 ${GARIS_ATAS[s]} ${
                sekarang ? "ring-2 ring-orange-400" : ""
              }`}
            >
              {sekarang && (
                <span className="absolute right-4 top-4 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                  Sekarang
                </span>
              )}
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Level {info.level}</p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">{info.label}</h3>
              <p className="text-sm text-slate-500">{info.ringkas}</p>
              <ul className="mt-4 space-y-2.5">
                {PANDUAN[s].map((t) => (
                  <li key={t} className="flex gap-2 text-sm leading-snug text-slate-700">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
