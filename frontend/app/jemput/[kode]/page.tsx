import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import LacakJemput from "@/components/LacakJemput";
import KontakRingkas from "@/components/KontakRingkas";

export async function generateMetadata({ params }: { params: Promise<{ kode: string }> }): Promise<Metadata> {
  const { kode } = await params;
  return { title: `Status ${decodeURIComponent(kode).toUpperCase()} · SiagaGenang` };
}

export default async function Halaman({
  params,
  searchParams,
}: {
  params: Promise<{ kode: string }>;
  searchParams: Promise<{ baru?: string }>;
}) {
  const { kode } = await params;
  const { baru } = await searchParams;

  return (
    <>
      <PageHeader
        judul="Status Jemput Evakuasi"
        deskripsi="Pantau perkembangan permintaan jemput. Halaman ini memperbarui dirinya sendiri."
      />
      <LacakJemput kode={decodeURIComponent(kode).toUpperCase()} baru={baru === "1"} />
      <div className="mt-5 lg:max-w-[calc(100%-360px)]">
        <KontakRingkas />
      </div>
    </>
  );
}
