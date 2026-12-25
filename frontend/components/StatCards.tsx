import { Droplets, Gauge, Tent, Users } from "lucide-react";
import { RINGKASAN, SISA_KAPASITAS, STATUS_UTAMA } from "@/lib/data";
import { STATUS, URUTAN_STATUS } from "@/lib/status";

export default function StatCards() {
  const status = STATUS[STATUS_UTAMA];

  return (
    <section aria-label="Ringkasan kondisi" className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {/* Status sungai */}
      <div className="col-span-2 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur sm:p-5 xl:col-span-1">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-500/20 text-orange-300">
            <Gauge className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-300">Status Sungai</p>
            <p className="mt-0.5 text-2xl font-extrabold text-orange-300">{status.label}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-1.5" aria-label={`Level ${status.level} dari 4`}>
          {URUTAN_STATUS.map((s) => (
            <span
              key={s}
              className={`h-1.5 flex-1 rounded-full ${
                STATUS[s].level <= status.level ? STATUS[s].bar : "bg-white/15"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-400">Level {status.level} dari 4 · {status.ringkas}</p>
      </div>

      <Kartu
        ikon={<Droplets className="h-5 w-5" />}
        warnaIkon="bg-sky-500/20 text-sky-300"
        judul="Genangan Aktif"
        nilai={`${RINGKASAN.genanganAktif} titik`}
        catatan={`Tersebar di ${RINGKASAN.rwTerdampak} RW`}
      />
      <Kartu
        ikon={<Tent className="h-5 w-5" />}
        warnaIkon="bg-emerald-500/20 text-emerald-300"
        judul="Posko Dibuka"
        nilai={`${RINGKASAN.poskoBuka} posko`}
        catatan={`${SISA_KAPASITAS} tempat masih tersedia`}
      />
      <Kartu
        ikon={<Users className="h-5 w-5" />}
        warnaIkon="bg-violet-500/20 text-violet-300"
        judul="Warga Dievakuasi"
        nilai={`${RINGKASAN.dievakuasiHariIni} jiwa`}
        catatan={`Hari ini · ${RINGKASAN.permintaanJemputAktif} permintaan jemput aktif`}
        className="col-span-2 xl:col-span-1"
      />
    </section>
  );
}

function Kartu({
  ikon,
  warnaIkon,
  judul,
  nilai,
  catatan,
  className = "",
}: {
  ikon: React.ReactNode;
  warnaIkon: string;
  judul: string;
  nilai: string;
  catatan: string;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur sm:p-5 ${className}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${warnaIkon}`}>{ikon}</span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-300">{judul}</p>
          <p className="mt-0.5 text-2xl font-extrabold text-white">{nilai}</p>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">{catatan}</p>
    </div>
  );
}
