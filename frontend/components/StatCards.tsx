"use client";

import Link from "next/link";
import { Droplets, LifeBuoy, Tent, UsersRound } from "@/components/ikon";
import { useDataPublik } from "./DataPublik";

// Empat angka penting dalam satu baris, masing-masing membuka halaman rinciannya
export default function StatCards() {
  const { RINGKASAN, POSKO } = useDataPublik();
  const sisa = POSKO.reduce((t, p) => t + Math.max(0, p.kapasitas - p.terisi), 0);

  const isi = [
    { ikon: Droplets, nilai: RINGKASAN.genanganAktif, label: "titik genangan aktif", href: "/peta" },
    { ikon: Tent, nilai: sisa, label: `tempat kosong di ${POSKO.length} posko`, href: "/posko" },
    { ikon: LifeBuoy, nilai: RINGKASAN.permintaanJemputAktif, label: "permintaan jemput ditangani", href: "/jemput" },
    { ikon: UsersRound, nilai: RINGKASAN.dievakuasi, label: "warga sudah dievakuasi", href: "/posko" },
  ];

  return (
    <section aria-label="Ringkasan kondisi" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid-cols-4">
      {isi.map(({ ikon: Ikon, ...i }) => (
        <Link
          key={i.label}
          href={i.href}
          className="flex flex-col gap-3 bg-white p-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:gap-4 sm:p-5"
        >
          <Ikon className="h-10 w-10 shrink-0 text-blue-700" />
          <span>
            <span className="angka inline-block text-[1.75rem] font-extrabold leading-none tabular-nums text-slate-900">{i.nilai}</span>
            <span className="mt-1.5 block text-sm leading-snug text-slate-600">{i.label}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
