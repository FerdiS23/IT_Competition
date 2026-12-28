"use client";

import Link from "next/link";
import { useDataPublik } from "./DataPublik";

// Empat angka penting dalam satu baris, masing-masing membuka halaman rinciannya
export default function StatCards() {
  const { RINGKASAN, POSKO } = useDataPublik();
  const sisa = POSKO.reduce((t, p) => t + Math.max(0, p.kapasitas - p.terisi), 0);

  const isi = [
    { nilai: RINGKASAN.genanganAktif, label: "titik genangan aktif", href: "/peta" },
    { nilai: sisa, label: `tempat kosong di ${POSKO.length} posko`, href: "/posko" },
    { nilai: RINGKASAN.permintaanJemputAktif, label: "permintaan jemput ditangani", href: "/jemput" },
    { nilai: RINGKASAN.dievakuasi, label: "warga sudah dievakuasi", href: "/posko" },
  ];

  return (
    <section aria-label="Ringkasan kondisi" className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid-cols-4">
      {isi.map((i) => (
        <Link key={i.label} href={i.href} className="bg-white p-4 transition-colors hover:bg-slate-50 sm:p-5">
          <span className="angka inline-block text-[28px] font-extrabold leading-none tabular-nums text-slate-900">{i.nilai}</span>
          <span className="mt-1.5 block text-sm leading-snug text-slate-600">{i.label}</span>
        </Link>
      ))}
    </section>
  );
}
