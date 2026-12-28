import type { Metadata } from "next";
import HalamanLaporan from "@/components/admin/HalamanLaporan";

export const metadata: Metadata = { title: "Laporan Warga · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanLaporan />;
}
