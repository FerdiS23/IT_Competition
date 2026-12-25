import { ArrowRight, MapPin, Navigation, Tent } from "lucide-react";
import { POSKO, type StatusPosko } from "@/lib/data";

const STATUS_POSKO: Record<StatusPosko, { label: string; dot: string; teks: string; bar: string }> = {
  buka: { label: "Buka", dot: "bg-emerald-500", teks: "text-emerald-700", bar: "bg-emerald-500" },
  "hampir-penuh": { label: "Hampir penuh", dot: "bg-amber-400", teks: "text-amber-700", bar: "bg-amber-400" },
  penuh: { label: "Penuh", dot: "bg-red-600", teks: "text-red-700", bar: "bg-red-600" },
};

function Terisi({ terisi, kapasitas, bar }: { terisi: number; kapasitas: number; bar: string }) {
  const persen = Math.round((terisi / kapasitas) * 100);
  return (
    <div className="min-w-[140px]">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-slate-900">
          {terisi}/{kapasitas}
        </span>
        <span className="text-xs text-slate-500">sisa {kapasitas - terisi}</span>
      </div>
      <div
        className="mt-1.5 h-2 rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Terisi ${persen} persen`}
      >
        <div className={`h-2 rounded-full ${bar}`} style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

export default function PoskoTable({ className = "" }: { className?: string }) {
  return (
    <section id="posko" className={`rounded-2xl bg-white p-5 shadow-xl shadow-navy-950/20 sm:p-6 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <Tent className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Posko Pengungsian</h2>
            <p className="text-sm leading-relaxed text-slate-500">Tempat mengungsi terdekat dan sisa kapasitasnya.</p>
          </div>
        </div>
        <a
          href="#posko"
          className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-800 sm:inline-flex"
        >
          Lihat semua <ArrowRight className="h-4 w-4" />
        </a>
      </div>

      {/* Tampilan tabel (tablet dan laptop) */}
      <div className="mt-5 hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="pb-3 pr-4 font-semibold">Posko</th>
              <th className="pb-3 pr-4 font-semibold">Status</th>
              <th className="pb-3 pr-4 font-semibold">Terisi</th>
              <th className="pb-3 pr-4 font-semibold">Kebutuhan Mendesak</th>
              <th className="pb-3 font-semibold">
                <span className="sr-only">Aksi</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {POSKO.map((p) => {
              const s = STATUS_POSKO[p.status];
              return (
                <tr key={p.id} className="align-middle">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white">
                        <Tent className="h-[18px] w-[18px]" />
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900">{p.nama}</p>
                        <p className="text-xs text-slate-500">
                          {p.rw} · {p.jarak}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 pr-4">
                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-semibold ${s.teks}`}>
                      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                      {s.label}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <Terisi terisi={p.terisi} kapasitas={p.kapasitas} bar={s.bar} />
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex flex-wrap gap-1.5">
                      {p.kebutuhan.map((k) => (
                        <span key={k} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                          {k}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 text-right">
                    <a
                      href="#peta"
                      className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold text-sky-700 ring-1 ring-sky-200 transition hover:bg-sky-50"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Arah
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tampilan kartu (HP) */}
      <ul className="mt-5 space-y-3 md:hidden">
        {POSKO.map((p) => {
          const s = STATUS_POSKO[p.status];
          return (
            <li key={p.id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{p.nama}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {p.rw} · {p.jarak}
                  </p>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold ${s.teks}`}>
                  <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                  {s.label}
                </span>
              </div>
              <div className="mt-3">
                <Terisi terisi={p.terisi} kapasitas={p.kapasitas} bar={s.bar} />
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.kebutuhan.map((k) => (
                  <span key={k} className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                    Butuh: {k}
                  </span>
                ))}
              </div>
              <a
                href="#peta"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-sm font-semibold text-sky-700 ring-1 ring-sky-200"
              >
                <Navigation className="h-4 w-4" /> Petunjuk Arah
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
