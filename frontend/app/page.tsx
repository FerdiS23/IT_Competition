import Sidebar from "@/components/Sidebar";
import MobileHeader from "@/components/MobileHeader";
import MobileNav from "@/components/MobileNav";
import TopBar from "@/components/TopBar";
import AlertBanner from "@/components/AlertBanner";
import StatCards from "@/components/StatCards";
import PosPantauCard from "@/components/PosPantauCard";
import PetaRingkas from "@/components/PetaRingkas";
import Capabilities from "@/components/Capabilities";
import PoskoTable from "@/components/PoskoTable";
import JemputCard from "@/components/JemputCard";
import KontakCard from "@/components/KontakCard";
import PanduanSiaga from "@/components/PanduanSiaga";

export default function Beranda() {
  return (
    <div className="page-bg min-h-screen">
      <Sidebar />

      <div className="lg:pl-[264px]">
        <MobileHeader />

        <main className="mx-auto max-w-[1360px] px-4 pb-32 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-9">
          <TopBar />
          <AlertBanner />
          <StatCards />

          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <PosPantauCard className="xl:col-span-5" />
            <div className="xl:col-span-7">
              <PetaRingkas />
              <Capabilities />
            </div>
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-12">
            <PoskoTable className="xl:col-span-8" />
            <div className="xl:col-span-4">
              <JemputCard />
            </div>
          </div>

          <KontakCard />

          <PanduanSiaga />

          <footer className="mt-10 border-t border-white/10 pt-6 text-sm leading-relaxed text-slate-400">
            <p>
              SiagaGenang membantu koordinasi siaga banjir di tingkat RT/RW. Layanan ini tidak menggantikan 112,
              BPBD, maupun Basarnas.
            </p>
            <p className="mt-1">
              <span className="font-semibold text-slate-300">Data simulasi:</span> semua angka dan kondisi pada halaman
              ini hanya untuk demonstrasi.
            </p>
            <p className="mt-3 text-xs text-slate-500">© 2026 Tim SiagaGenang · IT Competition 2026</p>
          </footer>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
