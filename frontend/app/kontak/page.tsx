import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import KontakCard from "@/components/KontakCard";

export const metadata: Metadata = { title: "Kontak Penting · SiagaGenang" };

export default function Halaman() {
  return (
    <>
      <PageHeader judul="Kontak Penting" deskripsi="Nomor layanan resmi yang bisa dihubungi saat keadaan darurat." />
      <KontakCard />
    </>
  );
}
