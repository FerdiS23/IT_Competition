
"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Clock,
  LifeBuoy,
  MapPin,
  MapPinned,
} from "lucide-react";
import { DIPERBARUI, WILAYAH } from "@/lib/data";

function sapaan() {
  const jam = Number(
    new Intl.DateTimeFormat("id-ID", {
      hour: "numeric",
      hour12: false,
      timeZone: "Asia/Makassar",
    }).format(new Date())
  );

  if (jam >= 4 && jam < 11) return "Selamat pagi";
  if (jam >= 11 && jam < 15) return "Selamat siang";
  if (jam >= 15 && jam < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function TopBar() {
  const [salam, setSalam] = useState("Selamat datang");

  useEffect(() => {
    setSalam(sapaan());
  }, []);

  return (
    <section className="relative isolate min-h-[360px] overflow-hidden rounded-[26px] bg-[#082b4b] shadow-xl shadow-slate-900/10 sm:min-h-[390px] lg:min-h-[420px]">
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url('/hero-banjir.png')" }}
      />

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06233e] via-[#0a3558]/95 to-[#0a3558]/35" />

      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06233e]/65 via-transparent to-transparent" />

      <div className="relative flex min-h-[360px] flex-col justify-between p-6 sm:min-h-[390px] sm:p-8 lg:min-h-[420px] lg:p-10">
        <div className="max-w-[680px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-blue-50 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Layanan Siaga Banjir Warga
          </div>

          <h1 className="mt-6 max-w-[620px] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[42px]">
            {salam}, Warga {WILAYAH.kelurahan}!
          </h1>

          <p className="mt-4 max-w-[540px] text-sm leading-7 text-blue-50/90 sm:text-base">
            Kenali kondisi banjir di lingkunganmu, temukan posko terdekat,
            dan dapatkan bantuan evakuasi. Tetap waspada dan utamakan
            keselamatan keluarga.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="#jemput"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-950/20 transition hover:bg-brand-600"
            >
              <LifeBuoy className="h-5 w-5" />
              Minta Bantuan Evakuasi
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href="#peta"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <MapPinned className="h-5 w-5" />
              Lihat Peta Banjir
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/20 pt-5 text-xs font-medium text-blue-50/90 sm:text-sm">
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-sky-300" />
            {WILAYAH.kelurahan}, {WILAYAH.kecamatan}
          </span>

          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-300" />
            Diperbarui {DIPERBARUI} WITA
          </span>
        </div>
      </div>
    </section>
  );
}
