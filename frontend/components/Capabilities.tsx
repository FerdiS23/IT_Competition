
import Link from "next/link";
import {
  ArrowUpRight,
  Gauge,
  LifeBuoy,
  Megaphone,
  Tent,
} from "lucide-react";

const ITEM = [
  {
    nomor: "01",
    ikon: Gauge,
    judul: "Pantau Sungai",
    teks: "Pantau ketinggian air dan kondisi sungai.",
    href: "#pos-pantau",
    warna: "bg-sky-50 text-sky-600",
    aksen: "group-hover:bg-sky-600",
  },
  {
    nomor: "02",
    ikon: LifeBuoy,
    judul: "Minta Bantuan",
    teks: "Ajukan bantuan penjemputan evakuasi.",
    href: "/jemput",
    warna: "bg-orange-50 text-orange-600",
    aksen: "group-hover:bg-orange-600",
  },
  {
    nomor: "03",
    ikon: Megaphone,
    judul: "Lapor Genangan",
    teks: "Laporkan genangan di lingkungan sekitar.",
    href: "/lapor",
    warna: "bg-amber-50 text-amber-600",
    aksen: "group-hover:bg-amber-500",
  },
  {
    nomor: "04",
    ikon: Tent,
    judul: "Cari Posko",
    teks: "Temukan posko dan kapasitas tersedia.",
    href: "#posko",
    warna: "bg-emerald-50 text-emerald-600",
    aksen: "group-hover:bg-emerald-600",
  },
];

export default function Capabilities() {
  return (
    <section aria-label="Layanan SiagaGenang">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-5 w-1 rounded-full bg-orange-500" />
            <h2 className="text-base font-bold text-slate-900">
              Layanan SiagaGenang
            </h2>
          </div>
          <p className="mt-1 pl-3 text-xs text-slate-500">
            Akses cepat informasi dan bantuan untuk warga Katimbang.
          </p>
        </div>

        <span className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-500">
          4 Layanan
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {ITEM.map(({ nomor, ikon: Ikon, judul, teks, href, warna, aksen }) => (
          <Link
            key={nomor}
            href={href}
            className="group flex min-h-[92px] items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-md"
          >
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${warna}`}>
              <Ikon className="h-5 w-5" strokeWidth={2} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <h3 className="text-sm font-bold text-slate-800">
                  {judul}
                </h3>
                <span className="text-[10px] font-semibold text-slate-300">
                  {nomor}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {teks}
              </p>
            </div>

            <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-50 text-slate-400 transition ${aksen} group-hover:text-white`}>
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
