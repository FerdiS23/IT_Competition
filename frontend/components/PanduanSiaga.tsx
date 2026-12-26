
import { AlertTriangle, CircleCheck, ShieldCheck } from "lucide-react";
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

const TEMA: Record<
  StatusSungai,
  {
    border: string;
    icon: string;
    badge: string;
    dot: string;
    background: string;
  }
> = {
  normal: {
    border: "border-t-emerald-500",
    icon: "bg-emerald-50 text-emerald-600",
    badge: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    background: "from-emerald-50/70",
  },
  waspada: {
    border: "border-t-amber-400",
    icon: "bg-amber-50 text-amber-600",
    badge: "bg-amber-50 text-amber-700",
    dot: "bg-amber-400",
    background: "from-amber-50/70",
  },
  siaga: {
    border: "border-t-orange-500",
    icon: "bg-orange-50 text-orange-600",
    badge: "bg-orange-100 text-orange-700",
    dot: "bg-orange-500",
    background: "from-orange-50/80",
  },
  awas: {
    border: "border-t-red-600",
    icon: "bg-red-50 text-red-600",
    badge: "bg-red-50 text-red-700",
    dot: "bg-red-600",
    background: "from-red-50/70",
  },
};

export default function PanduanSiaga() {
  return (
    <section id="panduan" className="mt-9">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-700 ring-1 ring-sky-100">
            <ShieldCheck className="h-3.5 w-3.5" />
            Panduan Keselamatan
          </div>

          <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Apa yang harus dilakukan?
          </h2>

          <p className="mt-1 text-sm leading-relaxed text-slate-500 sm:text-[15px]">
            Langkah yang perlu dilakukan sesuai kondisi ketinggian air sungai.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm sm:self-auto">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
          </span>
          Status saat ini: {STATUS[STATUS_UTAMA].label}
        </div>
      </div>

      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {URUTAN_STATUS.map((s) => {
          const info = STATUS[s];
          const tema = TEMA[s];
          const sekarang = s === STATUS_UTAMA;

          return (
            <article
              key={s}
              className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 border-t-4 bg-gradient-to-b ${tema.background} to-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${tema.border} ${
                sekarang
                  ? "ring-2 ring-orange-400 ring-offset-2 shadow-md shadow-orange-100"
                  : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Level {info.level}
                </span>

                {sekarang ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                    Sekarang
                  </span>
                ) : (
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${tema.badge}`}>
                    {info.label}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tema.icon}`}>
                  {s === "awas" ? (
                    <AlertTriangle className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </span>

                <div className="min-w-0">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {info.label}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {info.ringkas}
                  </p>
                </div>
              </div>

              <div className="my-4 h-px bg-slate-200/80" />

              <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Langkah yang disarankan
              </p>

              <ul className="flex-1 space-y-3">
                {PANDUAN[s].map((t) => (
                  <li key={t} className="flex items-start gap-2.5">
                    <CircleCheck
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        sekarang ? "text-orange-500" : "text-slate-400"
                      }`}
                    />
                    <span className="text-[13px] leading-relaxed text-slate-700">
                      {t}
                    </span>
                  </li>
                ))}
              </ul>

              {sekarang && (
                <div className="mt-4 rounded-lg border border-orange-100 bg-orange-50 px-3 py-2">
                  <p className="text-xs font-semibold leading-relaxed text-orange-800">
                    Prioritaskan keselamatan dan ikuti arahan petugas setempat.
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
