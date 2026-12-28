// Status banjir wilayah, dihitung dari laporan genangan yang sudah diverifikasi.
// Aturannya sama dengan Siaga::statusGenangan di backend.
// Warna selalu disertai label teks, supaya tetap terbaca oleh pengguna buta warna.

export type StatusBanjir = "normal" | "waspada" | "siaga" | "awas";

type StatusInfo = {
  label: string;
  level: number;
  ringkas: string;
  pemicu: string; // kapan status ini berlaku
  badge: string; // kelas Tailwind untuk badge
  dot: string; // kelas Tailwind untuk titik warna
  bar: string; // kelas Tailwind untuk isian bar
  hex: string; // warna untuk SVG peta
};

export const STATUS: Record<StatusBanjir, StatusInfo> = {
  normal: {
    label: "Normal",
    level: 1,
    ringkas: "Kondisi aman",
    pemicu: "Belum ada genangan yang diverifikasi.",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    hex: "#10b981",
  },
  waspada: {
    label: "Waspada",
    level: 2,
    ringkas: "Air mulai masuk",
    pemicu: "Lorong yang kena duluan mulai tergenang semata kaki.",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
    hex: "#f5b400",
  },
  siaga: {
    label: "Siaga",
    level: 3,
    ringkas: "Bersiap mengungsi",
    pemicu: "Air selutut, atau lorong lain mulai ikut tergenang.",
    badge: "bg-orange-50 text-orange-700 ring-orange-200",
    dot: "bg-orange-500",
    bar: "bg-orange-500",
    hex: "#f97316",
  },
  awas: {
    label: "Awas",
    level: 4,
    ringkas: "Segera mengungsi",
    pemicu: "Air sepinggang atau lebih di salah satu lorong.",
    badge: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-600",
    bar: "bg-red-600",
    hex: "#dc2626",
  },
};

export const URUTAN_STATUS: StatusBanjir[] = ["normal", "waspada", "siaga", "awas"];
