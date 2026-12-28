import Link from "next/link";
import { Megaphone } from "@/components/ikon";
import TopBar from "@/components/TopBar";
import StatCards from "@/components/StatCards";
import PetaRingkas from "@/components/PetaRingkas";
import ZonaGenangCard from "@/components/ZonaGenangCard";
import PoskoRingkas from "@/components/PoskoRingkas";
import { PanduanSekarang } from "@/components/PanduanSiaga";
import MengapaSiagaGenang from "@/components/MengapaSiagaGenang";

// Urutan beranda: kondisi sekarang, jalanku, peta, ke mana mengungsi, lalu latar masalah
export default function Beranda() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <TopBar />
      <StatCards />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <PetaRingkas />
        <ZonaGenangCard />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <PoskoRingkas />
        <div className="space-y-5 sm:space-y-6">
          <PanduanSekarang />
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900">Lorongmu tergenang?</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">Kirim foto dan ceritakan kondisinya. Setelah diverifikasi RT, warga di lorong berikutnya ikut diperingatkan.</p>
            <Link href="/lapor" className="mt-4 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-navy-900 px-5 text-base font-bold text-white transition-colors hover:bg-navy-800">
              <Megaphone isi className="h-6 w-6" /> Lapor genangan
            </Link>
          </section>
        </div>
      </div>

      <MengapaSiagaGenang />
    </div>
  );
}
