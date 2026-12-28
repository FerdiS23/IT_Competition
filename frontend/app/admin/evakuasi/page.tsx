import type { Metadata } from "next";
import HalamanEvakuasi from "@/components/admin/HalamanEvakuasi";

export const metadata: Metadata = { title: "Tugas Evakuasi · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanEvakuasi />;
}
