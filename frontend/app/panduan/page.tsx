import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PanduanSiaga from "@/components/PanduanSiaga";

export const metadata: Metadata = { title: "Panduan Siaga · SiagaGenang" };

export default function Halaman() {
  return (
    <>
      <PageHeader judul="Panduan Siaga" deskripsi="Apa yang harus dilakukan pada setiap status banjir. Status dihitung dari laporan genangan yang sudah diverifikasi RT." />
      <PanduanSiaga />
    </>
  );
}
