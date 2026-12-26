
import { Droplets, Gauge, Tent, Users } from "lucide-react";
import { RINGKASAN, SISA_KAPASITAS, STATUS_UTAMA } from "@/lib/data";
import { STATUS, URUTAN_STATUS } from "@/lib/status";

export default function StatCards() {
  const status = STATUS[STATUS_UTAMA];

  return (
    <section
      aria-label="Ringkasan kondisi"
      className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      <div className="col-span-2 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm sm:p-5 xl:col-span-1">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
            <Gauge className="h-5 w-5" />
          </span>

          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Status Sungai
            </p>
            <p className="mt-0.5 text-xl font-bold text-orange-600 sm:text-2xl">
              {status.label}
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-1.5" aria-label={`Level ${status.level} dari 4`}>
          {URUTAN_STATUS.map((s) => (
            <span
              key={s}
              className={`h-1.5 flex-1 rounded-full ${
                STATUS[s].level <= status.level
                  ? STATUS[s].bar
                  : "bg-slate-100"
              }`}
            />
          ))}
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Level {status.level} dari 4 · {status.ringkas}
        </p>
      </div>

      <Kartu
        ikon={<Droplets className="h-5 w-5" />}
        warnaIkon="bg-sky-50 text-sky-600"
        judul="Genangan Aktif"
        nilai={`${RINGKASAN.genanganAktif} titik`}
        catatan={`Tersebar di ${RINGKASAN.rwTerdampak} RW`}
      />

      <Kartu
        ikon={<Tent className="h-5 w-5" />}
        warnaIkon="bg-emerald-50 text-emerald-600"
        judul="Posko Dibuka"
        nilai={`${RINGKASAN.poskoBuka} posko`}
        catatan={`${SISA_KAPASITAS} tempat masih tersedia`}
      />

      <Kartu
        ikon={<Users className="h-5 w-5" />}
        warnaIkon="bg-violet-50 text-violet-600"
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
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${warnaIkon}`}
        >
          {ikon}
        </span>

        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            {judul}
          </p>
          <p className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            {nilai}
          </p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        {catatan}
      </p>
    </div>
  );
}
