import type { Metadata } from "next";
import HalamanKejadian from "@/components/admin/HalamanKejadian";

export const metadata: Metadata = { title: "Rekap Kejadian · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanKejadian />;
}
