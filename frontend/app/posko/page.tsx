import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PoskoTable from "@/components/PoskoTable";

export const metadata: Metadata = { title: "Posko Pengungsian · SiagaGenang" };

export default function Halaman() {
  return (
    <>
      <PageHeader judul="Posko Pengungsian" deskripsi="Daftar posko, sisa kapasitas, dan kebutuhan logistik yang paling dibutuhkan." />
      <PoskoTable />
    </>
  );
}
