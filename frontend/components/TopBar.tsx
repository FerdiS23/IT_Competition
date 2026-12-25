"use client";

import { useEffect, useState } from "react";
import { Bell, Clock, LifeBuoy } from "lucide-react";
import { DIPERBARUI, WILAYAH } from "@/lib/data";

function sapaan() {
  const jam = Number(
    new Intl.DateTimeFormat("id-ID", { hour: "numeric", hour12: false, timeZone: "Asia/Makassar" }).format(
      new Date()
    )
  );
  if (jam >= 4 && jam < 11) return "Selamat pagi";
  if (jam >= 11 && jam < 15) return "Selamat siang";
  if (jam >= 15 && jam < 18) return "Selamat sore";
  return "Selamat malam";
}

export default function TopBar() {
  // Sapaan dihitung di browser supaya tidak berbeda dengan hasil render server
  const [salam, setSalam] = useState("Selamat datang");
  useEffect(() => setSalam(sapaan()), []);

  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-[26px] font-extrabold tracking-tight text-white sm:text-3xl">
          {salam}, Warga {WILAYAH.kelurahan}
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-slate-300">
          Pantau kondisi banjir di lingkunganmu, cari posko terdekat, dan minta bantuan evakuasi dengan cepat.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 ring-1 ring-white/15">
          <Clock className="h-4 w-4 text-sky-300" />
          Diperbarui {DIPERBARUI}
        </span>
        <button
          type="button"
          aria-label="Notifikasi, 3 baru"
          className="relative hidden h-11 w-11 place-items-center rounded-xl text-slate-200 ring-1 ring-white/15 transition hover:bg-white/5 md:grid"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
            3
          </span>
        </button>
        <a
          href="#jemput"
          className="hidden items-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-[15px] font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600 md:inline-flex"
        >
          <LifeBuoy className="h-5 w-5" />
          Minta Jemput Evakuasi
        </a>
      </div>
    </div>
  );
}
