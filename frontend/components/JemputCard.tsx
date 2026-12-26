
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  LifeBuoy,
  ShieldCheck,
  Users,
} from "lucide-react";
import { RINGKASAN } from "@/lib/data";

export default function JemputCard() {
  return (
    <section
      id="jemput"
      className="relative flex h-full min-h-[340px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#f46a2a] via-[#ed5b1b] to-[#d9480f] p-5 text-white shadow-lg shadow-orange-900/15 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-14 h-48 w-48 rounded-full border border-white/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -top-7 h-32 w-32 rounded-full border border-white/15"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 400 120"
        className="pointer-events-none absolute -bottom-2 left-0 w-full opacity-15"
      >
        <path
          d="M0 60 C60 30 120 90 200 60 S340 30 400 60 V120 H0Z"
          fill="white"
        />
        <path
          d="M0 85 C70 60 130 110 210 85 S350 60 400 85 V120 H0Z"
          fill="white"
          opacity="0.6"
        />
      </svg>

      <div className="relative flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25">
            <LifeBuoy className="h-6 w-6" />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/90">
            <ShieldCheck className="h-3.5 w-3.5" />
            Layanan warga
          </span>
        </div>

        <h2 className="mt-5 max-w-sm text-xl font-extrabold leading-snug sm:text-2xl">
          Terjebak banjir dan tidak bisa keluar rumah?
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-relaxed text-orange-50">
          Jangan mengambil risiko menerobos banjir. Minta bantuan tim
          evakuasi untuk menjemput diri sendiri, keluarga, atau tetangga.
        </p>

        <div className="mt-5 rounded-xl border border-white/20 bg-white/10 p-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-white/90" />
            <p className="text-xs font-semibold text-white/90">
              Aktivitas permintaan evakuasi
            </p>
          </div>

          <p className="mt-2 text-3xl font-extrabold tabular-nums">
            {RINGKASAN.permintaanJemputAktif}
          </p>
          <p className="mt-0.5 text-xs text-orange-50">
            Permintaan sedang ditangani tim evakuasi
          </p>

          <div className="mt-3 flex items-center gap-2 border-t border-white/15 pt-3 text-[11px] leading-relaxed text-orange-50">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            Tim akan menindaklanjuti laporan berdasarkan kondisi dan
            prioritas evakuasi.
          </div>
        </div>

        <div className="mt-auto pt-5">
          <Link
            href="/jemput"
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-sm font-extrabold text-orange-700 shadow-lg shadow-orange-950/10 transition hover:-translate-y-0.5 hover:bg-orange-50 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <LifeBuoy className="h-5 w-5" />
            Minta Jemput Evakuasi
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <p className="mt-3 text-center text-[11px] leading-relaxed text-orange-50">
            Layanan pengajuan tersedia tanpa perlu login.
          </p>
        </div>
      </div>
    </section>
  );
}
