import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import PetaRingkas from "@/components/PetaRingkas";
import PeringatanJalan from "@/components/PeringatanJalan";
import ZonaGenangCard from "@/components/ZonaGenangCard";

export const metadata: Metadata = { title: "Peta Banjir · SiagaGenang" };

export default function Halaman() {
  return (
    <>
      <PageHeader judul="Peta Banjir" deskripsi="BTN Kodam III dan Perumahan Buka Mata: area yang kena air duluan, titik genangan, dan posko." />
      <div className="space-y-5 sm:space-y-6">
        <PeringatanJalan />
        <PetaRingkas lengkap />
        <ZonaGenangCard mendatar />
      </div>
    </>
  );
}
