"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { LoaderCircle, LocateFixed, MapPin, X } from "@/components/ikon";
import type { Koordinat } from "@/lib/peta";

const PilihLokasi = dynamic(() => import("./PilihLokasi"), {
  ssr: false,
  loading: () => <div className="grid h-[260px] place-items-center text-sm text-slate-600 sm:h-[300px]">Memuat peta...</div>,
});

// Isian lokasi: tombol "Gunakan lokasi saya" (GPS) + peta untuk menandai titik
export default function LokasiField({
  posisi,
  onChange,
  jalan,
  catatanKosong = "Belum ada titik. Lokasi di peta tidak wajib, tapi sangat membantu tim.",
}: {
  posisi: Koordinat | null;
  onChange: (p: Koordinat | null) => void;
  jalan?: string;
  catatanKosong?: string;
}) {
  const [mencari, setMencari] = useState(false);
  const [pesanGps, setPesanGps] = useState<string | null>(null);

  const gunakanGps = () => {
    if (!("geolocation" in navigator)) {
      setPesanGps("Perangkat ini tidak mendukung GPS. Tandai lokasi langsung di peta.");
      return;
    }
    setMencari(true);
    setPesanGps(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange([pos.coords.latitude, pos.coords.longitude]);
        setMencari(false);
      },
      () => {
        setPesanGps("Lokasi tidak bisa diambil. Izinkan akses lokasi di browser, atau tandai langsung di peta.");
        setMencari(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={gunakanGps}
          disabled={mencari}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-800 disabled:opacity-70"
        >
          {mencari ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
          {mencari ? "Mencari lokasi..." : "Gunakan lokasi saya"}
        </button>
        <span className="text-sm text-slate-600">atau ketuk peta untuk menandai titik</span>
      </div>

      {pesanGps && (
        <p className="mt-2 text-xs font-medium text-amber-700" aria-live="polite">
          {pesanGps}
        </p>
      )}

      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
        <PilihLokasi posisi={posisi} onPilih={onChange} jalan={jalan} />
      </div>

      {posisi ? (
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <MapPin className="h-3.5 w-3.5" />
            Lokasi ditandai ({posisi[0].toFixed(5)}, {posisi[1].toFixed(5)}). Pin bisa digeser.
          </span>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold hover:bg-emerald-100"
            aria-label="Hapus titik lokasi"
          >
            <X className="h-3.5 w-3.5" /> Hapus
          </button>
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-600">{catatanKosong}</p>
      )}
    </div>
  );
}
