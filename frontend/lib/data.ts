// ============================================================
// DATA SIMULASI
// Semua angka dan kondisi di file ini fiktif. Hanya dipakai jika server
// Laravel belum tersambung (lihat components/DataPublik.tsx).
// ============================================================

import { POSISI_POSKO, type Koordinat } from "./peta";
import type { StatusBanjir } from "./status";
import type { AreaGenang } from "./zona";

export const WILAYAH = {
  kelurahan: "Katimbang",
  kecamatan: "Biringkanaya",
  kota: "Makassar",
};

export const DIPERBARUI = "17.00 WITA";

export const STATUS_UTAMA: StatusBanjir = "siaga";

export const PERINGATAN: { status: StatusBanjir; judul: string; pesan: string } | null = {
  status: "siaga",
  judul: "Kotipa XIV dan Kotipa XVI tergenang",
  pesan: "Warga RW 06 diminta bersiap mengungsi. Dahulukan lansia, anak-anak, ibu hamil, dan penyandang disabilitas.",
};

export type RingkasanData = {
  genanganAktif: number;
  rwTerdampak: number;
  poskoBuka: number;
  dievakuasi: number;
  permintaanJemputAktif: number;
};

export const RINGKASAN: RingkasanData = {
  genanganAktif: 3,
  rwTerdampak: 1,
  poskoBuka: 4,
  dievakuasi: 38,
  permintaanJemputAktif: 3,
};

export type ZonaRW = { rw: string; status: StatusBanjir };

export const ZONA_RW: ZonaRW[] = ["01", "02", "03", "04", "05", "06"].map((no) => ({ rw: `RW ${no}`, status: no === "06" ? "siaga" : "normal" }));

export type StatusPosko = "buka" | "hampir-penuh" | "penuh";

export type Posko = {
  id: string;
  nama: string;
  rw: string;
  jarak: string;
  status: StatusPosko;
  terisi: number;
  kapasitas: number;
  kebutuhan: string[];
  lat?: number | null;
  lng?: number | null;
};

export const POSKO: Posko[] = [
  {
    id: "K1",
    nama: "Kantor Kelurahan Katimbang",
    rw: "RW 04",
    jarak: "0,8 km",
    status: "buka",
    terisi: 62,
    kapasitas: 120,
    kebutuhan: ["Selimut", "Air bersih"],
  },
  {
    id: "K2",
    nama: "Masjid Nurul Ikhlas",
    rw: "RW 06",
    jarak: "0,5 km",
    status: "hampir-penuh",
    terisi: 92,
    kapasitas: 100,
    kebutuhan: ["Popok bayi", "Susu balita"],
  },
  {
    id: "K3",
    nama: "SDN Paccerakkang",
    rw: "RW belum diisi",
    jarak: "1,2 km",
    status: "buka",
    terisi: 48,
    kapasitas: 150,
    kebutuhan: ["Makanan siap saji"],
  },
  {
    id: "K4",
    nama: "Masjid Ar Rahman",
    rw: "RW belum diisi",
    jarak: "1,6 km",
    status: "buka",
    terisi: 26,
    kapasitas: 80,
    kebutuhan: ["Obat-obatan"],
  },
];

export const SISA_KAPASITAS = POSKO.reduce((t, p) => t + (p.kapasitas - p.terisi), 0);

export type Kontak = { nama: string; keterangan: string; nomor: string; utama?: boolean };

// PENTING: ganti nomor BPBD dan kelurahan dengan nomor resmi yang sudah diverifikasi
// sebelum website dipublikasikan.
export const KONTAK: Kontak[] = [
  { nama: "Panggilan Darurat", keterangan: "Gratis, 24 jam", nomor: "112", utama: true },
  { nama: "BPBD Kota Makassar", keterangan: "Penanggulangan bencana", nomor: "(0411) xxx-xxxx" },
  { nama: "Kantor Kelurahan Katimbang", keterangan: "Koordinasi posko dan bantuan", nomor: "08xx-xxxx-xxxx" },
];

// null jika nomornya masih contoh (memuat huruf x), supaya tidak ada tombol telepon yang salah sambung
export function nomorTelepon(k: Kontak) {
  return /x/i.test(k.nomor) ? null : k.nomor.replace(/[^0-9+]/g, "");
}

// Jarak garis lurus dari tengah perumahan Kodam III, contoh "0,8 km"
export function jarakDariKodam(lat?: number | null, lng?: number | null) {
  if (lat == null || lng == null) return "lokasi belum ditandai";
  const dy = (lat + 5.1328) * 111.32;
  const dx = (lng - 119.5272) * 110.87;
  return `${Math.hypot(dx, dy).toFixed(1).replace(".", ",")} km dari Kotipa`;
}
POSKO.forEach((p) => {
  const posisi = POSISI_POSKO[p.id];
  p.jarak = jarakDariKodam(posisi?.[0], posisi?.[1]);
});

// Genangan terverifikasi. `area` memakai nama jalan yang sama dengan Zona Genang.
// id null = data contoh, belum ada di server
export type Genangan = { id: number | null; konfirmasi: number; area: string | null; rw: string; ketinggian: string; jam: string | null; posisi: Koordinat | null };

export const GENANGAN: Genangan[] = [
  { id: null, konfirmasi: 5, area: "Jl. Kotipa XIV", rw: "RW 06", ketinggian: "Selutut", jam: "15.25", posisi: [-5.13395, 119.52765] },
  { id: null, konfirmasi: 3, area: "Jl. Kotipa XIV", rw: "RW 06", ketinggian: "Semata kaki", jam: "15.40", posisi: [-5.1335, 119.52786] },
  { id: null, konfirmasi: 4, area: "Jl. Kotipa XVI", rw: "RW 06", ketinggian: "Selutut", jam: "15.50", posisi: [-5.1338, 119.52806] },
];

export const AREA: AreaGenang[] = [
  ["XIV", 1],
  ["XVI", 1],
  ["XIII", 2],
  ["XV", 2],
  ["XII", 2],
].map(([no, zona], i) => ({ id: -(i + 1), nama: `Jl. Kotipa ${no}`, rwId: 6, rw: "RW 06", zona: Number(zona), zonaLabel: null, catatan: null }));
