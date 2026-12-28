import type { Posko, StatusPosko } from "./data";
import type { Koordinat } from "./peta";

export const STATUS_POSKO: Record<StatusPosko, { label: string; bar: string; lencana: string }> = {
  buka: { label: "Tersedia", bar: "bg-emerald-600", lencana: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  "hampir-penuh": { label: "Hampir penuh", bar: "bg-amber-500", lencana: "bg-amber-50 text-amber-800 ring-amber-200" },
  penuh: { label: "Penuh", bar: "bg-red-600", lencana: "bg-red-50 text-red-800 ring-red-200" },
};

// Pakai titik di peta jika sudah ditandai admin, jika belum cari berdasarkan nama
export function alamatArah(p: Posko) {
  const tujuan = p.lat != null && p.lng != null ? `${p.lat},${p.lng}` : `${p.nama}, Biringkanaya, Makassar`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tujuan)}`;
}

// Jarak garis lurus dalam kilometer. Cukup teliti untuk jarak di dalam satu kecamatan.
export function jarakKm(a: Koordinat, b: Koordinat) {
  const dy = (a[0] - b[0]) * 111.32;
  const dx = (a[1] - b[1]) * 110.87;
  return Math.hypot(dx, dy);
}
