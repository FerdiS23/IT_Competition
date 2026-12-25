import {
  ChevronRight,
  Gauge,
  House,
  LifeBuoy,
  Map,
  Megaphone,
  Phone,
  ShieldCheck,
  Tent,
  UserRound,
} from "lucide-react";
import Logo from "./Logo";
import { WILAYAH } from "@/lib/data";

export const MENU = [
  { label: "Beranda", href: "#", icon: House, aktif: true },
  { label: "Peta Banjir", href: "#peta", icon: Map },
  { label: "Pos Pantau Sungai", href: "#pos-pantau", icon: Gauge },
  { label: "Jemput Evakuasi", href: "#jemput", icon: LifeBuoy },
  { label: "Lapor Genangan", href: "#lapor", icon: Megaphone },
  { label: "Posko Pengungsian", href: "#posko", icon: Tent },
  { label: "Panduan Siaga", href: "#panduan", icon: ShieldCheck },
  { label: "Kontak Penting", href: "#kontak", icon: Phone },
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-white/5 bg-navy-950 px-4 py-6 lg:flex">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="mt-9 flex-1 space-y-1" aria-label="Menu utama">
        {MENU.map(({ label, href, icon: Icon, aktif }) => (
          <a
            key={label}
            href={href}
            aria-current={aktif ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[15px] font-medium transition ${
              aktif
                ? "bg-white/10 text-white ring-1 ring-white/10"
                : "text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </a>
        ))}
      </nav>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-brand-500/15 text-brand-500">
          <UserRound className="h-5 w-5" />
        </span>
        <p className="mt-3 text-sm font-semibold text-white">Petugas RT/RW & Tim Evakuasi</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Masuk untuk memverifikasi laporan, mengisi pos pantau, dan menangani evakuasi.
        </p>
        <a
          href="#masuk"
          className="mt-4 block rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
        >
          Masuk Petugas
        </a>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 px-3 py-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-sky-500/15 text-sm font-bold text-sky-300">
          K
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-sm font-semibold text-white">Kel. {WILAYAH.kelurahan}</span>
          <span className="block truncate text-xs text-slate-400">
            Kec. {WILAYAH.kecamatan}, {WILAYAH.kota}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 text-slate-500" />
      </div>
    </aside>
  );
}
