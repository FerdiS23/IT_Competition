import type { Metadata } from "next";
import HalamanWargaRentan from "@/components/admin/HalamanWargaRentan";

export const metadata: Metadata = { title: "Warga Rentan · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanWargaRentan />;
}
