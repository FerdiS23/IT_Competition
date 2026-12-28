import { STATUS, type StatusBanjir } from "./status";
import type { AreaGenang } from "./zona";
import type { Genangan } from "./data";

export type Peringatan = {
  tingkat: "tergenang" | "bersiap" | "pantau" | "aman";
  judul: string;
  pesan: string;
};

// Urutan keparahan, dipakai untuk mengetahui kondisi yang memburuk
export const TINGKAT: Record<Peringatan["tingkat"], number> = { aman: 0, pantau: 1, bersiap: 2, tergenang: 3 };

// Menentukan peringatan untuk satu jalan, dari laporan terverifikasi dan status RW.
export function hitungPeringatan(jalan: AreaGenang, semua: AreaGenang[], genangan: Genangan[], status: StatusBanjir): Peringatan {
  const nama = jalan.nama.replace(/^Jl\. /, "");
  const tergenang = new Set(genangan.map((g) => g.area).filter(Boolean));

  // 1. Jalan ini sendiri sudah dilaporkan tergenang
  const milikku = genangan.filter((g) => g.area === jalan.nama);
  if (milikku.length > 0) {
    return {
      tingkat: "tergenang",
      judul: `${nama} sudah tergenang`,
      pesan: `Laporan terverifikasi: air ${milikku[0].ketinggian.toLowerCase()}. Segera ke posko. Jika tidak bisa keluar rumah, minta jemput.`,
    };
  }

  // 2. RW berstatus Awas: semua jalan diminta mengungsi
  if (status === "awas") {
    return { tingkat: "bersiap", judul: "Segera mengungsi", pesan: `${jalan.rw ?? "Wilayahmu"} berstatus Awas. Warga ${nama} diminta menuju posko sekarang.` };
  }

  // 3. Jalan lain di RW yang sama, yang biasanya kena bersamaan atau lebih dulu, sudah tergenang
  const lebihDulu = semua.filter((a) => a.id !== jalan.id && a.rwId === jalan.rwId && a.zona <= jalan.zona && tergenang.has(a.nama));
  if (lebihDulu.length > 0) {
    const daftar = new Intl.ListFormat("id", { type: "conjunction" }).format(lebihDulu.map((a) => a.nama.replace(/^Jl\. /, "")));
    return {
      tingkat: "bersiap",
      judul: `${nama}, bersiap sekarang`,
      pesan: `${daftar} sudah tergenang dan biasanya air sampai ke jalanmu bersamaan atau sesudahnya. Siapkan tas siaga dan dahulukan lansia, bayi, dan ibu hamil.`,
    };
  }

  // 4. Status RW: Zona 1 sejak Waspada, Zona 2 sejak Siaga
  if (jalan.zona <= STATUS[status].level - 1) {
    return {
      tingkat: "bersiap",
      judul: `${nama}, bersiap sekarang`,
      pesan: `${jalan.rw ?? "Wilayahmu"} berstatus ${STATUS[status].label} dan jalanmu termasuk Zona ${jalan.zona}. Siapkan tas siaga dan pindahkan barang ke tempat tinggi.`,
    };
  }

  if (STATUS[status].level >= 2) {
    return {
      tingkat: "pantau",
      judul: `${nama} belum terdampak`,
      pesan: `${jalan.rw ?? "Wilayahmu"} berstatus ${STATUS[status].label}. Tetap pantau halaman ini dan informasi dari RT/RW.`,
    };
  }

  // 5. RW ini aman, tetapi area lain di wilayah layanan sudah tergenang
  if (tergenang.size > 0) {
    const daftar = new Intl.ListFormat("id", { type: "conjunction" }).format(
      [...tergenang].map((a) => String(a).replace(/^Jl\. /, "")).sort((a, b) => a.localeCompare(b, "id")),
    );
    return {
      tingkat: "pantau",
      judul: `${nama} belum terdampak`,
      pesan: `${daftar} di RW sebelah sudah tergenang. Belum ada laporan terverifikasi di ${jalan.rw ?? "wilayahmu"}, tetapi mulailah bersiap dan pantau halaman ini.`,
    };
  }

  return { tingkat: "aman", judul: `${nama} aman`, pesan: "Belum ada genangan terverifikasi di sekitar jalanmu." };
}
