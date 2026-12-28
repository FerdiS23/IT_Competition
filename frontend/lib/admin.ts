// ============================================================
// Sisi petugas: sesi login (token Sanctum) dan tipe data API
// ============================================================

import { api, ApiError } from "./api";

const KUNCI_TOKEN = "siagagenang_token";

export function ambilToken(): string | null {
  try {
    return localStorage.getItem(KUNCI_TOKEN);
  } catch {
    return null;
  }
}

export function simpanToken(token: string) {
  try {
    localStorage.setItem(KUNCI_TOKEN, token);
  } catch {
    /* penyimpanan browser tidak tersedia */
  }
}

export function hapusToken() {
  try {
    localStorage.removeItem(KUNCI_TOKEN);
  } catch {
    /* abaikan */
  }
}

// Panggilan API yang wajib login. Jika token kedaluwarsa, petugas diarahkan ke halaman masuk.
export async function apiPetugas<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = ambilToken();
  try {
    return await api<T>(path, {
      ...init,
      headers: { ...(init.headers ?? {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      hapusToken();
      if (typeof window !== "undefined") window.location.href = "/admin?sesi=habis";
    }
    throw err;
  }
}

// Mengirim data JSON (PATCH/POST/PUT)
export function kirimJson<T>(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown) {
  return apiPetugas<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

// ---------- Tipe data ----------

export type Peran = "ketua_rt" | "ketua_rw" | "tim_evakuasi" | "pengelola_posko" | "admin_kelurahan";

export type Petugas = {
  id: number;
  nama: string;
  email: string;
  role: Peran;
  roleLabel: string;
  noHp: string | null;
  rw: { id: number; nama: string } | null;
  rt: { id: number; nama: string } | null;
};

export type StatusBanjir = "normal" | "waspada" | "siaga" | "awas";

export type StatusLaporan = "menunggu" | "terverifikasi" | "ditolak" | "diteruskan" | "selesai";

export type LaporanPetugas = {
  id: number;
  jenis: "genangan" | "saluran";
  penyebabLabel: string | null;
  ketinggianLabel: string | null;
  rt: string | null;
  rw: string | null;
  lat: number | null;
  lng: number | null;
  jumlahKonfirmasi: number;
  status: StatusLaporan;
  waktu: string;
  foto: string | null;
  deskripsi: string | null;
  alasanTolak: string | null;
  area: string | null;
  zona: number | null;
  namaPelapor: string | null;
  noHp: string | null;
};

export type StatusCek = "belum" | "aman" | "sudah_mengungsi" | "butuh_jemput";

export type WargaRentan = {
  id: number;
  namaKk: string;
  alamat: string;
  rtId: number;
  rt: string | null;
  rw: string | null;
  areaId: number | null;
  area: string | null;
  zona: number | null;
  kategori: string[];
  kategoriLabel: string[];
  jumlahOrang: number;
  noHp: string | null;
  statusCek: StatusCek;
  statusCekLabel: string;
  dicekPada: string | null;
  dicekOleh: string | null;
  catatan: string | null;
};

export type TugasJemput = {
  id: number;
  kode: string;
  sumber: "warga" | "cek_rentan";
  namaPelapor: string;
  noHp: string;
  untukOrangLain: boolean;
  alamatPatokan: string;
  lat: number | null;
  lng: number | null;
  jumlahOrang: number;
  kondisiLabel: string[];
  ketinggianLabel: string;
  status: "diterima" | "menuju_lokasi" | "berhasil_dievakuasi" | "dibatalkan";
  statusLabel: string;
  skor: number;
  menungguMenit: number;
  rt: string | null;
  rw: string | null;
  area: string | null;
  zona: number | null;
  tim: string | null;
  posko: string | null;
  foto: string | null;
  dibuat: string;
};

export type StatusPosko = "buka" | "hampir-penuh" | "penuh" | "tutup";

export type PoskoData = {
  id: string;
  dbId: number;
  nama: string;
  rw: string | null;
  status: StatusPosko;
  terisi: number;
  kapasitas: number;
  kebutuhan: string[];
  alamat: string | null;
  lat: number | null;
  lng: number | null;
  rwId?: number | null;
  pengelolaId?: number | null;
  pengelola?: string | null;
  daftarKebutuhan?: { id: number; namaBarang: string; status: "dibutuhkan" | "cukup" | "berlebih" }[];
};

export type DashboardKelurahan = {
  statusUtama: StatusBanjir;
  jemput: { diterima: number; menujuLokasi: number; berhasilDievakuasi: number; dibatalkan: number };
  genanganAktif: number;
  laporanMenunggu: number;
  totalPengungsi: number;
  sisaKapasitas: number;
  wargaRentan: { total: number; butuhJemput: number; belumDicek: number };
  rekapRw: {
    rw: string;
    status: StatusBanjir;
    jumlahKejadian: number;
    rumahTerdampak: number;
    totalPengungsi: number;
    totalEvakuasi: number;
    penyebabTerbanyak: string | null;
    kejadianTerakhir: string | null;
  }[];
};

export type Kejadian = {
  id: number;
  rw: string | null;
  tanggal: string;
  ketinggianMaks: number | null;
  rumahTerdampak: number | null;
  jumlahPengungsi: number | null;
  jumlahEvakuasi: number | null;
  penyebab: string[];
  penyebabLabel: string[];
  catatan: string | null;
};

export type Notifikasi = {
  id: number;
  judul: string;
  pesan: string;
  tipe: string;
  tautan: string | null;
  dibaca: boolean;
  waktu: string;
};

// ---------- Label dan warna ----------

export const LABEL_STATUS: Record<StatusBanjir, string> = {
  normal: "Normal",
  waspada: "Waspada",
  siaga: "Siaga",
  awas: "Awas",
};

export const WARNA_STATUS: Record<StatusBanjir, string> = {
  normal: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  waspada: "bg-yellow-50 text-yellow-800 ring-yellow-200",
  siaga: "bg-orange-50 text-orange-700 ring-orange-200",
  awas: "bg-red-50 text-red-700 ring-red-200",
};

export const LABEL_LAPORAN: Record<StatusLaporan, string> = {
  menunggu: "Menunggu verifikasi",
  terverifikasi: "Terverifikasi",
  ditolak: "Ditolak",
  diteruskan: "Diteruskan ke kelurahan",
  selesai: "Selesai ditangani",
};

export const WARNA_LAPORAN: Record<StatusLaporan, string> = {
  menunggu: "bg-amber-50 text-amber-800 ring-amber-200",
  terverifikasi: "bg-blue-50 text-blue-700 ring-blue-200",
  ditolak: "bg-slate-100 text-slate-600 ring-slate-200",
  diteruskan: "bg-violet-50 text-violet-700 ring-violet-200",
  selesai: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

export const WARNA_CEK: Record<StatusCek, string> = {
  belum: "bg-slate-100 text-slate-700 ring-slate-200",
  aman: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sudah_mengungsi: "bg-blue-50 text-blue-700 ring-blue-200",
  butuh_jemput: "bg-red-50 text-red-700 ring-red-200",
};

export const LABEL_POSKO: Record<StatusPosko, string> = {
  buka: "Buka",
  "hampir-penuh": "Hampir penuh",
  penuh: "Penuh",
  tutup: "Tutup",
};

export const WARNA_POSKO: Record<StatusPosko, string> = {
  buka: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  "hampir-penuh": "bg-amber-50 text-amber-800 ring-amber-200",
  penuh: "bg-red-50 text-red-700 ring-red-200",
  tutup: "bg-slate-100 text-slate-600 ring-slate-200",
};

export function tautanPeta(lat: number | null, lng: number | null) {
  return lat != null && lng != null ? `https://www.google.com/maps/search/?api=1&query=${lat},${lng}` : null;
}

export function nomorTelepon(nomor: string) {
  return nomor.replace(/[^0-9+]/g, "");
}

// Nomor WhatsApp: 08xx -> 628xx
export function nomorWa(nomor: string) {
  const angka = nomor.replace(/[^0-9]/g, "");
  return angka.startsWith("0") ? `62${angka.slice(1)}` : angka;
}

// ---------- Analisis urutan genangan ----------

export type AnalisisGenang = {
  totalKejadian: number;
  minimalKejadian: number;
  data: {
    areaId: number;
    nama: string;
    zonaSekarang: number;
    usulan: number | null;
    jumlahLaporan: number;
    kejadianMuncul: number;
    kejadianDuluan: number;
  }[];
};
