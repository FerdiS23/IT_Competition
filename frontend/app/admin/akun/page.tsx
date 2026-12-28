import type { Metadata } from "next";
import HalamanAkun from "@/components/admin/HalamanAkun";

export const metadata: Metadata = { title: "Akun Petugas · Panel Petugas SiagaGenang" };

export default function Halaman() {
  return <HalamanAkun />;
}
