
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

      <div className="min-h-screen lg:pl-[264px]">
        <MobileHeader />

        <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <TopBar />

          <section className="mt-7">
            <AlertBanner />
          </section>

          <section className="mt-7">
            <StatCards />
          </section>

          <section className="mt-8 grid items-start gap-6 xl:grid-cols-12">
            <div className="min-w-0 xl:col-span-5" id="pos-pantau">
              <PosPantauCard className="h-full" />
            </div>

            <div className="min-w-0 space-y-6 xl:col-span-7">
              <div id="peta">
                <PetaRingkas />
              </div>
              <Capabilities />
            </div>
          </section>

          <section className="mt-7 grid items-start gap-6 xl:grid-cols-12">
            <div className="min-w-0 xl:col-span-8" id="posko">
              <PoskoTable className="h-full" />
            </div>

            <div className="min-w-0 xl:col-span-4" id="jemput">
              <JemputCard />
            </div>
          </section>

          <section className="mt-7" id="kontak">
            <KontakCard />
          </section>

          <section className="mt-7" id="panduan">
            <PanduanSiaga />
          </section>

          <footer className="relative mt-14 overflow-hidden rounded-3xl bg-[#081f38] text-white shadow-xl shadow-slate-900/15">
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/[0.07]" />
            <div className="absolute -right-8 -top-20 h-56 w-56 rounded-full border border-white/[0.07]" />
            <div className="absolute -bottom-32 left-[35%] h-72 w-72 rounded-full bg-sky-500/[0.07] blur-3xl" />

            <div className="relative grid gap-10 p-6 sm:p-8 lg:grid-cols-[1.3fr_0.7fr] lg:gap-14 lg:p-10">
              <div>
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 shadow-lg shadow-orange-950/30">
                    <span className="text-xl font-black text-white">S</span>
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight">
                      SiagaGenang
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-sky-200/70">
                      Flood Monitoring & Evacuation System
                    </p>
                  </div>
                </div>

                <p className="mt-6 max-w-xl text-sm leading-7 text-slate-300">
                  Menghubungkan informasi kondisi banjir, peringatan
                  wilayah, dan koordinasi evakuasi dalam satu sistem
                  untuk membantu warga dan petugas RT/RW di Kelurahan
                  Katimbang.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Pantau
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-[11px] font-semibold text-amber-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Peringatkan
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-1.5 text-[11px] font-semibold text-orange-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                    Evakuasi
                  </span>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-400/15 to-orange-500/10 p-5 sm:p-6">
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl" />

                <div className="relative">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/15 text-amber-300 ring-1 ring-amber-300/20">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path d="M12 3 22 20H2L12 3Z" strokeLinejoin="round" />
                        <path d="M12 9v5m0 3h.01" strokeLinecap="round" />
                      </svg>
                    </span>

                    <span className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Demo Mode
                    </span>
                  </div>

                  <h3 className="mt-5 text-base font-extrabold text-white">
                    Informasi Demonstrasi
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-amber-100/80">
                    Angka, ketinggian air, kapasitas posko, dan kondisi
                    banjir yang ditampilkan merupakan data simulasi
                    untuk demonstrasi sistem, bukan informasi kejadian
                    aktual.
                  </p>

                  <div className="mt-5 flex items-center gap-2 border-t border-amber-200/15 pt-4">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-[11px] font-semibold text-amber-200">
                      Data simulasi · Bukan data real-time
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden border-t border-white/10">
              <svg
                viewBox="0 0 1440 100"
                preserveAspectRatio="none"
                className="absolute inset-x-0 -top-1 h-12 w-full opacity-[0.08]"
                aria-hidden="true"
              >
                <path
                  d="M0 45 C180 5 260 85 450 45 S720 5 900 45 S1170 85 1440 35 V100 H0Z"
                  fill="#7dd3fc"
                />
              </svg>

              <div className="relative flex flex-col gap-3 px-6 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-10">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <p className="font-semibold text-slate-300">
                    © 2026 Tim SiagaGenang
                  </p>
                  <span className="hidden text-slate-600 sm:inline">•</span>
                  <p className="text-slate-400">
                    IT Competition 2026
                  </p>
                </div>

                <div className="flex items-center gap-2 text-slate-400">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    className="h-4 w-4"
                  >
                    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                  Kelurahan Katimbang, Makassar
                </div>
              </div>
            </div>
          </footer>
        </main>
      </div>

      <MobileNav />
    </div>
  );
}
