"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, LifeBuoy, Map, Megaphone, Phone, PhoneCall, ShieldCheck, Tent } from "@/components/ikon";
import Logo from "./Logo";
import UkuranHuruf from "./UkuranHuruf";

export const MENU = [
  { label: "Beranda", href: "/", icon: House },
  { label: "Peta Banjir", href: "/peta", icon: Map },
  { label: "Lapor Genangan", href: "/lapor", icon: Megaphone },
  { label: "Posko Pengungsian", href: "/posko", icon: Tent },
  { label: "Panduan Siaga", href: "/panduan", icon: ShieldCheck },
  { label: "Kontak Penting", href: "/kontak", icon: Phone },
];

// Menu aktif ditentukan dari alamat halaman yang sedang dibuka
export function menuAktif(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Menu samping"
      className="fixed inset-y-0 left-0 z-40 hidden w-[16.5rem] flex-col overflow-y-auto bg-navy-950 px-4 py-6 text-white lg:flex"
    >
      <div className="px-1">
        <Logo />
      </div>

      <Link
        href="/jemput"
        aria-current={menuAktif(pathname, "/jemput") ? "page" : undefined}
        className="mt-8 flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 text-base font-bold text-white transition-colors hover:bg-brand-600"
      >
        <LifeBuoy isi className="h-6 w-6" /> Minta jemput
      </Link>

      <nav className="mt-5 flex-1 space-y-1" aria-label="Menu utama">
        {MENU.map(({ label, href, icon: Icon }) => {
          const aktif = menuAktif(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={aktif ? "page" : undefined}
              className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-[0.9375rem] transition-colors ${aktif ? "bg-white font-bold text-navy-950" : "font-medium text-slate-200 hover:bg-white/10 hover:text-white"}`}
            >
              <Icon isi={aktif} className={`h-6 w-6 shrink-0 ${aktif ? "text-brand-500" : "text-sky-200"}`} /> {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 px-1">
        <UkuranHuruf gelap />
      </div>

      <a href="tel:112" className="mt-4 flex items-center gap-3 rounded-xl border border-white/20 px-4 py-3 transition-colors hover:bg-white/10">
        <PhoneCall className="h-5 w-5 shrink-0" />
        <span>
          <span className="block text-base font-bold leading-tight">Darurat 112</span>
          <span className="block text-xs text-slate-300">Gratis, 24 jam</span>
        </span>
      </a>
    </aside>
  );
}
