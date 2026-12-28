import type { Metadata } from "next";
import HalamanPosko from "@/components/admin/HalamanPosko";

export const metadata: Metadata = { title: "Kelola Posko · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanPosko />;
}
