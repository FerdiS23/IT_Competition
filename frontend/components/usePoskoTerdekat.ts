"use client";

import type { Posko } from "@/lib/data";
import { tengahLorong } from "@/lib/kodam";
import { jarakKm } from "@/lib/posko";
import { useDataPublik } from "./DataPublik";
import { usePeringatanJalanku } from "./usePeringatanJalanku";

export type PoskoBerjarak = Posko & { km: number | null; jarak: string | null };

// Posko diurutkan dari yang terdekat dengan jalan pilihan warga. Yang penuh selalu di bawah.
// Tanpa jalan pilihan, yang paling lega di atas.
export function usePoskoTerdekat(): { daftar: PoskoBerjarak[]; asal: string | null } {
  const { POSKO } = useDataPublik();
  const { jalan } = usePeringatanJalanku();
  const titik = tengahLorong(jalan?.nama);
  const asal = titik && jalan ? jalan.nama.replace(/^(Jl\.|Perumahan) /, "") : null;
  const sisa = (p: Posko) => Math.max(0, p.kapasitas - p.terisi);

  const daftar = POSKO.map((p) => {
    const km = titik && p.lat != null && p.lng != null ? jarakKm(titik, [p.lat, p.lng]) : null;
    return { ...p, km, jarak: km === null ? null : `${km.toFixed(1).replace(".", ",")} km dari ${asal}` };
  }).sort((a, b) => Number(sisa(a) === 0) - Number(sisa(b) === 0) || (a.km ?? Infinity) - (b.km ?? Infinity) || sisa(b) - sisa(a));

  return { daftar, asal };
}
