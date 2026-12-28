import {
  ClipboardList,
  Droplets,
  HeartHandshake,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Tent,
  UsersRound,
  type Ikon as TipeIkon,
} from "@/components/ikon";
import type { Peran } from "@/lib/admin";

export type MenuAdmin = { label: string; href: string; ikon: TipeIkon; peran: Peran[] };

const RT_RW_ADMIN: Peran[] = ["ketua_rt", "ketua_rw", "admin_kelurahan"];

// Menu panel petugas. Setiap menu hanya tampil untuk peran yang berhak.
export const MENU_ADMIN: MenuAdmin[] = [
  { label: "Ringkasan", href: "/admin", ikon: LayoutDashboard, peran: RT_RW_ADMIN },
  { label: "Laporan Warga", href: "/admin/laporan", ikon: Megaphone, peran: RT_RW_ADMIN },
  { label: "Warga Rentan", href: "/admin/warga-rentan", ikon: HeartHandshake, peran: RT_RW_ADMIN },
  { label: "Tugas Evakuasi", href: "/admin/evakuasi", ikon: LifeBuoy, peran: ["tim_evakuasi", "admin_kelurahan"] },
  { label: "Kelola Posko", href: "/admin/posko", ikon: Tent, peran: ["pengelola_posko", "admin_kelurahan"] },
  { label: "Zona Genang", href: "/admin/zona", ikon: Droplets, peran: ["admin_kelurahan"] },
  { label: "Rekap Kejadian", href: "/admin/kejadian", ikon: ClipboardList, peran: ["admin_kelurahan"] },
  { label: "Akun Petugas", href: "/admin/akun", ikon: UsersRound, peran: ["admin_kelurahan"] },
];

export function menuUntuk(peran: Peran) {
  return MENU_ADMIN.filter((m) => m.peran.includes(peran));
}

// Menu yang sesuai dengan alamat halaman (yang paling spesifik)
export function menuDariAlamat(pathname: string) {
  return [...MENU_ADMIN]
    .sort((a, b) => b.href.length - a.href.length)
    .find((m) => (m.href === "/admin" ? pathname === "/admin" : pathname === m.href || pathname.startsWith(`${m.href}/`)));
}

// Halaman pertama setelah login, sesuai peran
export function halamanAwal(peran: Peran) {
  return menuUntuk(peran)[0]?.href ?? "/admin";
}
