"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";
import MobileNav from "./MobileNav";
import Footer from "./Footer";
import { TerapkanUkuranHuruf } from "./UkuranHuruf";
import { CatatanSumber, DataPublikProvider } from "./DataPublik";
import PasangAplikasi from "./PasangAplikasi";
import PemantauJalan from "./PemantauJalan";

// Kerangka bersama halaman warga: sidebar (laptop), header + menu bawah (HP), dan footer.
// Halaman panel petugas (/admin) memakai kerangkanya sendiri, jadi dilewati di sini.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <DataPublikProvider>
      <PemantauJalan />
      <TerapkanUkuranHuruf />
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-5 focus:py-3 focus:text-base focus:font-bold focus:text-slate-900 focus:shadow-lg"
      >
        Langsung ke isi
      </a>
      <div className="page-bg min-h-screen">
        <Sidebar />

        <div className="min-h-screen lg:pl-[16.5rem]">
          <MobileHeader />

          <main id="isi" tabIndex={-1} className="outline-none mx-auto max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
            <CatatanSumber />
            {children}
            <PasangAplikasi />
            <Footer />
          </main>
        </div>

        <MobileNav />
      </div>
    </DataPublikProvider>
  );
}
