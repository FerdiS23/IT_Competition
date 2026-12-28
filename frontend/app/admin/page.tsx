"use client";

import { usePanel } from "@/components/admin/AdminShell";
import DashboardKelurahan from "@/components/admin/DashboardKelurahan";
import RingkasanWilayah from "@/components/admin/RingkasanWilayah";
import { Memuat } from "@/components/admin/ui";

// Halaman utama panel: isinya menyesuaikan peran petugas.
// Peran lain dialihkan ke halaman tugasnya oleh AdminShell.
export default function Halaman() {
  const { petugas } = usePanel();

  if (petugas.role === "admin_kelurahan") return <DashboardKelurahan />;
  if (petugas.role === "ketua_rt" || petugas.role === "ketua_rw") return <RingkasanWilayah />;
  return <Memuat teks="Membuka halaman tugasmu..." />;
}
