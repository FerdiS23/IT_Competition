
import { ArrowRight, Siren } from "lucide-react";

export default function AlertBanner() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mt-6 flex flex-col gap-4 rounded-2xl border border-orange-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-5"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-600">
          <Siren className="h-5 w-5" />
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-orange-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
              Siaga
            </span>
            <h2 className="text-sm font-bold text-slate-900 sm:text-base">
              Air sungai naik di Pos 2 dan Pos 3
            </h2>
          </div>

          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
            Warga RW 05 dan RW 06 diminta bersiap mengungsi.
            Dahulukan lansia, anak-anak, ibu hamil, dan penyandang disabilitas.
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
        <a
          href="#posko"
          className="inline-flex items-center justify-center rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-orange-700 transition hover:bg-orange-50"
        >
          Posko Terdekat
        </a>

        <a
          href="#panduan"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700"
        >
          Yang Harus Dilakukan
          <ArrowRight className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
