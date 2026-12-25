import { ArrowRight, Siren } from "lucide-react";

export default function AlertBanner() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mt-6 flex flex-col gap-4 rounded-2xl border border-orange-200 bg-[#fff5ee] p-4 shadow-lg shadow-navy-950/20 sm:flex-row sm:items-center sm:p-5"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-orange-500 text-white shadow-md shadow-orange-500/30">
        <Siren className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-orange-500 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">
            Siaga
          </span>
          <p className="font-bold text-slate-900">Air sungai naik di Pos 2 dan Pos 3</p>
        </div>
        <p className="mt-1 text-[15px] leading-relaxed text-slate-700">
          Warga RW 05 dan RW 06 diminta bersiap mengungsi. Dahulukan lansia, anak-anak, ibu hamil, dan penyandang
          disabilitas.
        </p>
      </div>
      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <a
          href="#posko"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-orange-700 ring-1 ring-orange-200 transition hover:bg-orange-50 "
        >
          Posko Terdekat
        </a>
        <a
          href="#panduan"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 "
        >
          Yang Harus Dilakukan
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
