// ============================================================
// DATA SIMULASI
// Semua angka dan kondisi di file ini fiktif, hanya untuk demo.
// Nanti diganti dengan data dari API Laravel (lihat README).
// ============================================================

import type { StatusSungai } from "./status";

export const WILAYAH = {
  kelurahan: "Katimbang",
  kecamatan: "Biringkanaya",
  kota: "Makassar",
  sungai: "Sungai Biring Je'ne",
};

export const DIPERBARUI = "17.00 WITA";

export type Tren = "naik" | "stabil" | "turun";

export type PosPantau = {
  id: string;
  nama: string;
  lokasi: string;
  tinggiMeter: number;
  status: StatusSungai;
  tren: Tren;
  perubahan: string;
  diperbarui: string;
  petugas: string;
};

// Batas status (meter) pada patok pos pantau
export const BATAS = { waspada: 1.2, siaga: 1.8, awas: 2.4, maksimal: 3 };

export const POS_PANTAU: PosPantau[] = [
  {
    id: "P2",
    nama: "Pos 2 · Tengah",
    lokasi: "Dekat RW 05",
    tinggiMeter: 2.1,
    status: "siaga",
    tren: "naik",
    perubahan: "Naik 20 cm/jam",
    diperbarui: "16.58",
    petugas: "Petugas RW 05",
  },
  {
    id: "P3",
    nama: "Pos 3 · Hilir",
    lokasi: "Dekat RW 06",
    tinggiMeter: 1.9,
    status: "siaga",
    tren: "naik",
    perubahan: "Naik 10 cm/jam",
    diperbarui: "17.00",
    petugas: "Petugas RW 06",
  },
  {
    id: "P1",
    nama: "Pos 1 · Hulu",
    lokasi: "Dekat RW 01",
    tinggiMeter: 1.4,
    status: "waspada",
    tren: "stabil",
    perubahan: "Stabil",
    diperbarui: "16.55",
    petugas: "Petugas RW 01",
  },
];

export const STATUS_UTAMA: StatusSungai = "siaga";

export const RINGKASAN = {
  genanganAktif: 6,
  rwTerdampak: 3,
  poskoBuka: 4,
  dievakuasiHariIni: 38,
  permintaanJemputAktif: 3,
};

export type ZonaRW = { rw: string; status: StatusSungai };

export const ZONA_RW: ZonaRW[] = [
  { rw: "RW 01", status: "normal" },
  { rw: "RW 02", status: "waspada" },
  { rw: "RW 03", status: "normal" },
  { rw: "RW 04", status: "waspada" },
  { rw: "RW 05", status: "siaga" },
  { rw: "RW 06", status: "siaga" },
];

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
    rw: "RW 05",
    jarak: "0,5 km",
    status: "hampir-penuh",
    terisi: 92,
    kapasitas: 100,
    kebutuhan: ["Popok bayi", "Susu balita"],
  },
  {
    id: "K3",
    nama: "SD Paccerakkang",
    rw: "RW 02",
    jarak: "1,2 km",
    status: "buka",
    terisi: 48,
    kapasitas: 150,
    kebutuhan: ["Makanan siap saji"],
  },
  {
    id: "K4",
    nama: "Masjid Lailatul Qadar BTP Blok AF",
    rw: "RW 03",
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
