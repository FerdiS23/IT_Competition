// Aturan dan pengolahan yang sama untuk formulir Jemput dan Lapor

import { ApiError } from "./api";
import type { Koordinat } from "./peta";

const MAKS_FOTO_MB = 4; // sama dengan batas di backend

export const PESAN_BELUM_LENGKAP = "Masih ada isian yang perlu dilengkapi.";

export const nomorHpSesuai = (hp: string) => /^[0-9+\-\s]{8,20}$/.test(hp.trim());

export const fotoTerlaluBesar = (foto: File | null) => foto !== null && foto.size > MAKS_FOTO_MB * 1024 * 1024;

export const PESAN_FOTO_BESAR = `Ukuran foto maksimal ${MAKS_FOTO_MB} MB.`;

// Menyusun data kiriman. Isian kosong tidak ikut dikirim.
export function susunKiriman(isian: Record<string, string | File | null>, posisi: Koordinat | null): FormData {
  const data = new FormData();
  for (const [kunci, nilai] of Object.entries(isian)) {
    const bersih = typeof nilai === "string" ? nilai.trim() : nilai;
    if (bersih) data.append(kunci, bersih);
  }
  if (posisi) {
    data.append("lat", String(posisi[0]));
    data.append("lng", String(posisi[1]));
  }
  return data;
}

// Menempatkan pesan validasi Laravel di bawah isian yang bersangkutan
export function galatDariServer<K extends string>(err: unknown, peta: Record<string, K>): Partial<Record<K, string>> | null {
  if (!(err instanceof ApiError) || !err.errors) return null;
  const hasil: Partial<Record<K, string>> = {};
  for (const [kunci, pesan] of Object.entries(err.errors)) {
    if (peta[kunci]) hasil[peta[kunci]] = pesan[0];
  }
  return hasil;
}

// Membawa warga ke isian pertama yang perlu diperbaiki, bukan hanya memberi pesan di bawah
export function tujuKeGalat() {
  requestAnimationFrame(() => {
    const pesan = [...document.querySelectorAll<HTMLElement>("[id^=galat-]")].find((p) => p.textContent?.trim());
    if (!pesan) return;
    pesan.scrollIntoView({ block: "center" });
    document.querySelector<HTMLElement>(`[aria-describedby="${pesan.id}"]:not([type=file]):not([role=radiogroup])`)?.focus({ preventScroll: true });
  });
}
