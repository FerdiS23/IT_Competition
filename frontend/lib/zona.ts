// Zona Genang: urutan area terendam menurut pengalaman warga dan RT/RW.
// Nilai dan skornya sama dengan app/Support/Siaga.php di backend.

export type AreaGenang = {
  id: number;
  nama: string;
  rwId: number;
  rw: string | null;
  zona: number;
  zonaLabel: string | null;
  catatan: string | null;
};

export const LABEL_ZONA: Record<number, string> = {
  1: "Kena duluan",
  2: "Menyusul",
  3: "Terakhir atau jarang",
};

export const MULAI_ZONA: Record<number, string> = {
  1: "Dicek dan diungsikan sejak Waspada",
  2: "Dicek dan diungsikan sejak Siaga",
  3: "Diungsikan saat Awas",
};

export const SKOR_ZONA: Record<number, number> = { 1: 6, 2: 3, 3: 0 };

export const WARNA_ZONA: Record<number, string> = {
  1: "bg-blue-700 text-white",
  2: "bg-blue-100 text-blue-800",
  3: "bg-slate-100 text-slate-600",
};

// Warna garis lorong di peta
export const HEX_ZONA: Record<number, string> = { 1: "#1D4ED8", 2: "#60A5FA", 3: "#CBD5E1" };
