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
  Waves,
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
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto border-r border-white/10 bg-[#081F36] px-4 py-5 text-white lg:flex">
      <div className="rounded-2xl px-2 py-2">
        <Logo />
      </div>

      <div className="mt-8 px-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Menu utama
        </p>
      </div>

      <nav className="mt-3 flex-1 space-y-1" aria-label="Menu utama">
        {MENU.map(({ label, href, icon: Icon, aktif }) => (
          <a
            key={label}
            href={href}
            aria-current={aktif ? "page" : undefined}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all duration-200 ${
              aktif
                ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30"
                : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon
              className={`h-[18px] w-[18px] shrink-0 transition ${
                aktif
                  ? "text-white"
                  : "text-slate-400 group-hover:text-sky-300"
              }`}
            />
            <span className="flex-1">{label}</span>
            {aktif && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          </a>
        ))}
      </nav>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
          <UserRound className="h-5 w-5" />
        </div>

        <p className="mt-3 text-sm font-bold text-white">
          Area Petugas
        </p>

        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Akses khusus petugas RT/RW dan tim evakuasi untuk mengelola
          laporan serta informasi kondisi wilayah.
        </p>

        <a
          href="#masuk"
          className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-3 py-2.5 text-xs font-bold text-white shadow-lg shadow-orange-950/20 transition hover:bg-orange-600"
        >
          <UserRound className="h-4 w-4" />
          Masuk sebagai Petugas
        </a>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-500/15 text-sky-300">
          <Waves className="h-4 w-4" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold text-white">
            Kel. {WILAYAH.kelurahan}
          </span>
          <span className="mt-1 block truncate text-[10px] text-slate-400">
            Kec. {WILAYAH.kecamatan}, {WILAYAH.kota}
          </span>
        </span>

        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
      </div>
    </aside>
  );
}