"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { LifeBuoy } from "@/components/ikon";
import { WILAYAH } from "@/lib/data";
import { STATUS, URUTAN_STATUS } from "@/lib/status";
import { useDataPublik } from "./DataPublik";
import PeringatanJalan from "./PeringatanJalan";

function sapaan() {
  const jam = Number(new Intl.DateTimeFormat("id-ID", { hour: "numeric", hour12: false, timeZone: "Asia/Makassar" }).format(new Date()));
  if (jam >= 4 && jam < 11) return "Selamat pagi";
  if (jam >= 11 && jam < 15) return "Selamat siang";
  if (jam >= 15 && jam < 18) return "Selamat sore";
  return "Selamat malam";
}

// Bagian pembuka beranda: kondisi saat ini, tindakan yang bisa diambil warga
export default function TopBar() {
  const { DIPERBARUI, PERINGATAN, STATUS_UTAMA } = useDataPublik();
  // Jam hanya diketahui di browser, jadi server memakai sapaan umum
  const salam = useSyncExternalStore(
    () => () => {},
    sapaan,
    () => "Selamat datang",
  );
  const status = STATUS[STATUS_UTAMA];

  return (
    <section className="relative rounded-2xl bg-navy-950 text-white">
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
        <Image src="/hero-banjir.png" alt="" fill priority sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover object-[50%_45%]" />
        <div className="absolute inset-0 bg-navy-950/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy-950 lg:from-10% lg:via-navy-950/75 lg:via-45% lg:to-navy-950/10" />
      </div>

      <div className="relative grid grid-cols-[minmax(0,1fr)] gap-5 p-4 sm:gap-7 sm:p-8 lg:py-12 lg:grid-cols-[minmax(0,1fr)_430px] lg:items-center lg:gap-10">
        <div>
          <p className="text-base text-slate-200">
            {salam}, warga {WILAYAH.sebutan}.
          </p>

          <div className="mt-5 flex items-center gap-3">
            <span
              className={`angka shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-base font-bold ${STATUS_UTAMA === "waspada" ? "bg-amber-400 text-slate-950" : STATUS_UTAMA === "siaga" ? "bg-orange-500 text-slate-950" : STATUS_UTAMA === "awas" ? "bg-red-600 text-white" : "bg-emerald-400 text-slate-950"}`}
            >
              Status {status.label}
            </span>
            <span className="flex gap-1" role="img" aria-label={`Level ${status.level} dari 4`}>
              {URUTAN_STATUS.map((s) => (
                <span key={s} className={`h-2 w-6 rounded-sm ${STATUS[s].level <= status.level ? STATUS[s].bar : "bg-white/25"}`} />
              ))}
            </span>
          </div>

          <div aria-live="polite">
            <h1 className="angka mt-4 max-w-[16ch] text-balance text-[2rem] font-extrabold leading-[1.12] tracking-tight sm:text-[2.75rem]">
              {PERINGATAN?.judul ?? "Belum ada area yang tergenang"}
            </h1>
            <p className="angka mt-3 max-w-[52ch] text-base leading-relaxed text-slate-100">
              {PERINGATAN?.pesan ?? "Belum ada peringatan untuk warga. Tetap pantau informasi dari RT/RW."}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:flex sm:gap-3">
            <Link
              href="/jemput"
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-brand-500 px-3 text-base sm:px-5 font-bold text-white transition-colors hover:bg-brand-600"
            >
              <LifeBuoy isi className="h-6 w-6" /> Minta jemput
            </Link>
            <Link
              href="/panduan"
              className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-white px-3 text-center text-base font-bold leading-tight text-navy-900 sm:px-5 transition-colors hover:bg-slate-100"
            >
              Panduan siaga
            </Link>
          </div>
          <p className="mt-5 text-sm text-slate-200">Dari laporan warga yang diverifikasi RT. Diperbarui {DIPERBARUI}.</p>
        </div>

        <PeringatanJalan tegak />
      </div>
    </section>
  );
}
