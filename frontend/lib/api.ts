// ============================================================
// Penghubung ke backend Laravel (SiagaGenang API)
// Alamat API diatur di file .env.local:
//   NEXT_PUBLIC_API_URL=http://localhost:8000/api
// ============================================================

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;

  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { Accept: "application/json", ...(init.headers ?? {}) },
    });
  } catch {
    throw new ApiError("Server tidak dapat dihubungi. Periksa koneksi internet atau coba beberapa saat lagi.", 0);
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 429) {
      throw new ApiError("Terlalu banyak kiriman dalam waktu singkat. Tunggu sebentar lalu coba lagi.", 429);
    }
    if (res.status === 422) {
      throw new ApiError("Ada isian yang belum sesuai. Periksa kembali formulir.", 422, data?.errors);
    }
    throw new ApiError(data?.message ?? "Terjadi kesalahan. Coba lagi.", res.status, data?.errors);
  }

  return data as T;
}

// ---------- Tipe data dari API ----------

export type Wilayah = { id: number; nama: string; rt: { id: number; nama: string }[] };

export type JemputTerkirim = { kode: string; status: string; pesan: string };

export type StatusJemput = {
  kode: string;
  status: "diterima" | "menuju_lokasi" | "berhasil_dievakuasi" | "dibatalkan";
  statusLabel: string;
  jumlahOrang: number;
  alamatPatokan: string;
  dibuat: string;
  posko: { nama: string; alamat: string | null } | null;
  riwayat: { status: string; label: string; catatan: string | null; waktu: string }[];
};

export type LaporanTerkirim = { id: number; kunci: string; pesan: string };

export type StatusLaporanSaya = "menunggu" | "terverifikasi" | "ditolak" | "diteruskan" | "selesai";

export type LaporanSaya = {
  id: number;
  jenis: "genangan" | "saluran";
  lokasi: string;
  status: StatusLaporanSaya;
  statusLabel: string;
  alasanTolak: string | null;
  waktu: string;
};

// ---------- Pilihan formulir (sama dengan nilai di backend) ----------

export const KONDISI = [
  { id: "lansia", label: "Lansia" },
  { id: "bayi_balita", label: "Bayi / balita" },
  { id: "ibu_hamil", label: "Ibu hamil" },
  { id: "disabilitas", label: "Penyandang disabilitas" },
  { id: "sakit", label: "Sedang sakit" },
] as const;

export const KETINGGIAN = [
  { id: "mata_kaki", label: "Semata kaki", tinggi: 1 },
  { id: "lutut", label: "Selutut", tinggi: 2 },
  { id: "pinggang", label: "Sepinggang", tinggi: 3 },
  { id: "dada", label: "Sedada", tinggi: 4 },
  { id: "atap", label: "Hampir atap", tinggi: 5 },
] as const;

export const PENYEBAB = [
  { id: "luapan_sungai", label: "Luapan sungai" },
  { id: "saluran_tersumbat", label: "Saluran tersumbat" },
  { id: "sampah", label: "Penumpukan sampah" },
  { id: "resapan_tertutup", label: "Daerah resapan tertutup" },
  { id: "lainnya", label: "Lainnya" },
] as const;
