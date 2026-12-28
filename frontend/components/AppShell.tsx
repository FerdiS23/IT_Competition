"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import MobileHeader from "./MobileHeader";
import MobileNav from "./MobileNav";
import Footer from "./Footer";
import { CatatanSumber, DataPublikProvider } from "./DataPublik";

// Kerangka bersama halaman warga: sidebar (laptop), header + menu bawah (HP), dan footer.
// Halaman panel petugas (/admin) memakai kerangkanya sendiri, jadi dilewati di sini.
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <DataPublikProvider>
    <div className="page-bg min-h-screen">
      <Sidebar />

      <div className="min-h-screen lg:pl-[264px]">
        <MobileHeader />

        <main className="mx-auto max-w-[1440px] px-4 pb-32 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <CatatanSumber />
          {children}
          <Footer />
        </main>
      </div>

      <MobileNav />
    </div>
    </DataPublikProvider>
  );
}
