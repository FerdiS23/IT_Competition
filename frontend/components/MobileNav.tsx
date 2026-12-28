"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, House, LifeBuoy, Map, Megaphone, Menu, X, type Ikon as TipeIkon } from "@/components/ikon";
import { MENU, menuAktif } from "./Sidebar";
import UkuranHuruf from "./UkuranHuruf";

const DI_BILAH = ["/", "/peta", "/lapor"];
const kelasItem = (aktif: boolean) =>
  `flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[12px] ${aktif ? "font-bold text-blue-700" : "font-medium text-slate-700"}`;

// Bilah bawah untuk HP. Menu selain tiga yang utama dibuka lewat tombol Lainnya.
export default function MobileNav() {
  const pathname = usePathname();
  const lembar = useRef<HTMLDialogElement>(null);
  const lainnya = MENU.filter((m) => !DI_BILAH.includes(m.href));

  // Tutup lembar menu setelah berpindah halaman
  useEffect(() => lembar.current?.close(), [pathname]);

  const item = (label: string, href: string, Ikon: TipeIkon) => {
    const aktif = menuAktif(pathname, href);
    return (
      <Link href={href} aria-current={aktif ? "page" : undefined} className={kelasItem(aktif)}>
        <Ikon isi={aktif} className="h-[28px] w-[28px]" /> {label}
      </Link>
    );
  };

  return (
    <>
      <nav aria-label="Menu bawah" className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-300 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5 px-1">
          {item("Beranda", "/", House)}
          {item("Peta", "/peta", Map)}
          <Link
            href="/jemput"
            aria-current={menuAktif(pathname, "/jemput") ? "page" : undefined}
            className="m-1.5 flex flex-col items-center justify-center gap-0.5 rounded-xl bg-brand-500 text-[12px] font-bold text-white"
          >
            <LifeBuoy isi className="h-[28px] w-[28px]" /> Jemput
          </Link>
          {item("Lapor", "/lapor", Megaphone)}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => lembar.current?.showModal()}
            className={kelasItem(lainnya.some((m) => menuAktif(pathname, m.href)))}
          >
            <Menu className="h-[28px] w-[28px]" /> Lainnya
          </button>
        </div>
      </nav>

      <dialog
        ref={lembar}
        aria-label="Menu lainnya"
        onClick={(e) => e.target === lembar.current && lembar.current?.close()}
        className="mx-0 mb-0 mt-auto w-full max-w-none rounded-t-2xl bg-white p-0 pb-[env(safe-area-inset-bottom)] backdrop:bg-slate-950/60 lg:hidden"
      >
        <div className="p-3">
          <div className="flex items-center justify-between pl-3">
            <p className="text-lg font-bold text-slate-900">Menu lainnya</p>
            <button
              type="button"
              onClick={() => lembar.current?.close()}
              aria-label="Tutup menu"
              className="grid h-11 w-11 place-items-center rounded-lg text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-1">
            {lainnya.map(({ label, href, icon: Ikon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => lembar.current?.close()}
                  aria-current={menuAktif(pathname, href) ? "page" : undefined}
                  className="flex min-h-[56px] items-center gap-4 rounded-lg px-3 text-base font-semibold text-slate-900 active:bg-slate-100"
                >
                  <Ikon className="h-7 w-7 text-blue-700" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight className="h-5 w-5 text-slate-500" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t border-slate-200 px-3 pb-2 pt-4">
            <UkuranHuruf />
          </div>
        </div>
      </dialog>
    </>
  );
}
