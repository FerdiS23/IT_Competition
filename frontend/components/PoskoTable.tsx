"use client";

import { useState } from "react";
import { Navigation, Search } from "@/components/ikon";
import type { Posko, StatusPosko } from "@/lib/data";
import { alamatArah, STATUS_POSKO } from "@/lib/posko";
import { usePoskoTerdekat } from "./usePoskoTerdekat";

type Filter = "semua" | StatusPosko;

const FILTER: [Filter, string][] = [
  ["semua", "Semua"],
  ["buka", "Tersedia"],
  ["hampir-penuh", "Hampir penuh"],
  ["penuh", "Penuh"],
];

function Terisi({ p }: { p: Posko }) {
  const persen = p.kapasitas > 0 ? Math.min(100, Math.round((p.terisi / p.kapasitas) * 100)) : 0;
  const sisa = Math.max(0, p.kapasitas - p.terisi);
  return (
    <div>
      <p className="text-sm text-slate-600">
        <span className="text-base font-bold tabular-nums text-slate-900">{sisa === 0 ? "Penuh" : `Sisa ${sisa}`}</span> dari {p.kapasitas} tempat
      </p>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${p.nama} terisi ${persen} persen`}
      >
        <div className={`h-full ${STATUS_POSKO[p.status].bar}`} style={{ width: `${persen}%` }} />
      </div>
    </div>
  );
}

export default function PoskoTable() {
  const { daftar: POSKO, asal } = usePoskoTerdekat();
  const [filter, setFilter] = useState<Filter>("semua");
  const [cari, setCari] = useState("");

  const kata = cari.trim().toLowerCase();
  const daftar = POSKO.filter((p) => (filter === "semua" || p.status === filter) && `${p.nama} ${p.rw}`.toLowerCase().includes(kata));
  const kapasitas = POSKO.reduce((t, p) => t + p.kapasitas, 0);
  const terisi = POSKO.reduce((t, p) => t + p.terisi, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4 sm:p-6">
        <p className="text-lg text-slate-700">
          <span className="angka font-bold text-slate-900">{Math.max(0, kapasitas - terisi)} tempat kosong</span> di {POSKO.length} posko. {terisi} orang sedang
          mengungsi.
        </p>
        <p className="mt-1 text-sm text-slate-600">
          {asal ? `Diurutkan dari yang terdekat dengan ${asal}.` : "Pilih jalanmu di beranda untuk mengurutkan posko dari yang terdekat."}
        </p>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {FILTER.map(([nilai, label]) => (
              <button
                key={nilai}
                type="button"
                onClick={() => setFilter(nilai)}
                aria-pressed={filter === nilai}
                className={`min-h-[44px] shrink-0 rounded-xl px-4 text-sm font-semibold transition-colors ${filter === nilai ? "bg-navy-900 text-white" : "border border-slate-300 text-slate-700 hover:bg-slate-50"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative md:w-[260px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              placeholder="Cari nama posko atau RW"
              aria-label="Cari posko"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-base outline-none placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm"
            />
          </div>
        </div>
      </div>

      <ul className="divide-y divide-slate-200">
        {daftar.map((p) => (
          <li key={p.id} className="grid gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1.2fr)_220px_minmax(0,1fr)_auto] lg:items-center lg:gap-6">
            <div>
              <h2 className="text-base font-bold text-slate-900">{p.nama}</h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {[p.rw, p.jarak].filter((t) => t && !/belum/.test(t)).join(", ") || (p.lat != null ? "Lokasinya ada di peta" : "Lokasi belum ditandai")}
              </p>
              <span className={`mt-2 inline-block rounded-md px-2 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_POSKO[p.status].lencana}`}>
                {STATUS_POSKO[p.status].label}
              </span>
            </div>
            <Terisi p={p} />
            <div className="text-sm">
              <p className="text-slate-600">Dibutuhkan</p>
              <p className="mt-0.5 font-semibold text-slate-900">{p.kebutuhan.length ? p.kebutuhan.join(", ") : "Belum ada kebutuhan"}</p>
            </div>
            <a
              href={alamatArah(p)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Petunjuk arah ke ${p.nama}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              <Navigation className="h-4 w-4" /> Petunjuk arah
            </a>
          </li>
        ))}
      </ul>

      {daftar.length === 0 && (
        <div className="px-4 py-12 text-center">
          <p className="text-base font-semibold text-slate-900">Tidak ada posko yang cocok</p>
          <p className="mt-1 text-sm text-slate-600">Ubah kata pencarian atau tampilkan semua posko.</p>
          <button
            type="button"
            onClick={() => {
              setFilter("semua");
              setCari("");
            }}
            className="mt-4 min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Tampilkan semua
          </button>
        </div>
      )}

      <p className="border-t border-slate-200 px-4 py-4 text-sm text-slate-600 sm:px-6">Kapasitas diisi pengelola posko dan bisa berubah saat kamu di jalan.</p>
    </section>
  );
}
