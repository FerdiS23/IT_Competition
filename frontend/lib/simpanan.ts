// Simpanan ringan di HP warga (localStorage): jalan pilihan, laporan yang pernah dikirim, dan sejenisnya.
// Semua akses dibungkus di sini karena simpanan bisa tidak tersedia, misalnya di mode penyamaran.

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

export const KUNCI = {
  jalanku: "siagagenang_jalanku",
  peringatan: "siagagenang_peringatan",
  tingkat: "siagagenang_tingkat",
  konfirmasi: "siagagenang_konfirmasi",
  perangkat: "siagagenang_perangkat",
  laporan: "siagagenang_laporan",
  jemput: "siagagenang_jemput",
  pelapor: "siagagenang_pelapor",
  data: "siagagenang_data",
  huruf: "siagagenang_huruf",
} as const;

type Kunci = (typeof KUNCI)[keyof typeof KUNCI];

const BERUBAH = "siagagenang:simpanan";

function bacaMentah(kunci: Kunci): string | null {
  try {
    return localStorage.getItem(kunci);
  } catch {
    return null;
  }
}

function urai<T>(mentah: string | null): T | null {
  if (mentah === null) return null;
  try {
    return JSON.parse(mentah) as T;
  } catch {
    return null;
  }
}

export const baca = <T>(kunci: Kunci): T | null => urai<T>(bacaMentah(kunci));

export function tulis(kunci: Kunci, nilai: unknown) {
  try {
    localStorage.setItem(kunci, JSON.stringify(nilai));
    window.dispatchEvent(new Event(BERUBAH));
  } catch {
    /* simpanan penuh atau tidak tersedia: fitur tetap jalan tanpa mengingat */
  }
}

// Kode acak untuk mengenali HP yang sama saat mengonfirmasi laporan. Tidak memuat data pribadi.
export function kodePerangkat(): string {
  const ada = baca<string>(KUNCI.perangkat);
  if (ada) return ada;
  const kode = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  tulis(KUNCI.perangkat, kode);
  return kode;
}

function langganan(panggil: () => void) {
  window.addEventListener(BERUBAH, panggil);
  window.addEventListener("storage", panggil);
  return () => {
    window.removeEventListener(BERUBAH, panggil);
    window.removeEventListener("storage", panggil);
  };
}

// Nilai simpanan yang ikut berubah di semua komponen. `null` jika belum ada.
export function useSimpanan<T>(kunci: Kunci): [T | null, (nilai: T) => void] {
  const mentah = useSyncExternalStore(
    langganan,
    () => bacaMentah(kunci),
    () => null,
  );
  const nilai = useMemo(() => urai<T>(mentah), [mentah]);
  const simpan = useCallback((baru: T) => tulis(kunci, baru), [kunci]);
  return [nilai, simpan];
}

type Pelapor = { nama: string; hp: string };

// Isian nama dan nomor HP. Terisi otomatis dari kiriman sebelumnya di HP ini sampai warga mengubahnya.
export function usePelapor() {
  const [tersimpan, simpan] = useSimpanan<Pelapor>(KUNCI.pelapor);
  const [nama, setNama] = useState<string | null>(null);
  const [hp, setHp] = useState<string | null>(null);
  const kini: Pelapor = { nama: nama ?? tersimpan?.nama ?? "", hp: hp ?? tersimpan?.hp ?? "" };

  const ingat = () => {
    if (kini.nama.trim() || kini.hp.trim()) simpan({ nama: kini.nama.trim(), hp: kini.hp.trim() });
  };

  return { ...kini, setNama, setHp, ingat };
}
