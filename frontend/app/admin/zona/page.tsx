import type { Metadata } from "next";
import HalamanZona from "@/components/admin/HalamanZona";

export const metadata: Metadata = { title: "Zona Genang · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanZona />;
}
