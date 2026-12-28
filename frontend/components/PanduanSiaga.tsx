"use client";

import Link from "next/link";
import { AddressBook, Backpack, BatteryCharging, Broadcast, Broom, HeartHandshake, LifeBuoy, Lightning, Stairs, Tent, Waves, type Ikon } from "@/components/ikon";
import { STATUS, URUTAN_STATUS, type StatusBanjir } from "@/lib/status";
import { useDataPublik } from "./DataPublik";

const PANDUAN: Record<StatusBanjir, { ikon: Ikon; teks: string }[]> = {
  normal: [{ ikon: Broadcast, teks: "Pantau informasi dari RT/RW" }, { ikon: Broom, teks: "Bersihkan saluran air di sekitar rumah" }, { ikon: AddressBook, teks: "Simpan nomor kontak penting" }],
  waspada: [{ ikon: Backpack, teks: "Siapkan tas siaga: dokumen, obat, senter, pakaian" }, { ikon: BatteryCharging, teks: "Isi daya HP dan power bank" }, { ikon: Stairs, teks: "Pindahkan barang berharga ke tempat tinggi" }],
  siaga: [{ ikon: HeartHandshake, teks: "Dahulukan lansia, anak, ibu hamil, dan penyandang disabilitas" }, { ikon: Lightning, teks: "Matikan listrik dari MCB jika aman dilakukan" }, { ikon: Tent, teks: "Cek posko terdekat yang masih punya tempat" }],
  awas: [{ ikon: Tent, teks: "Segera menuju posko terdekat" }, { ikon: LifeBuoy, teks: "Jika terjebak, minta jemput evakuasi" }, { ikon: Waves, teks: "Jauhi arus air dan kabel listrik" }],
};

function Langkah({ status }: { status: StatusBanjir }) {
  return (
    <ul className="space-y-3">
      {PANDUAN[status].map(({ ikon: Gambar, teks }) => (
        <li key={teks} className="flex items-center gap-3 text-base leading-snug text-slate-800">
          <Gambar className="h-8 w-8 shrink-0 text-blue-700" /> {teks}
        </li>
      ))}
    </ul>
  );
}

// Versi beranda: hanya langkah untuk status sekarang
export function PanduanSekarang() {
  const { STATUS_UTAMA } = useDataPublik();
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold text-slate-900">Lakukan sekarang</h2>
        <Link href="/panduan" className="shrink-0 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
          Panduan lengkap
        </Link>
      </div>
      <p className="mb-5 mt-1 text-sm text-slate-600">Langkah saat status {STATUS[STATUS_UTAMA].label}.</p>
      <Langkah status={STATUS_UTAMA} />
    </section>
  );
}

export default function PanduanSiaga() {
  const { STATUS_UTAMA } = useDataPublik();
  return (
    <ol className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {URUTAN_STATUS.map((s) => {
        const kini = s === STATUS_UTAMA;
        return (
          <li key={s} aria-current={kini ? "step" : undefined} className={`relative grid gap-4 p-5 pl-7 sm:p-7 sm:pl-9 md:grid-cols-[260px_minmax(0,1fr)] md:gap-8 ${kini ? "bg-blue-50" : ""}`}>
            <span className={`absolute inset-y-0 left-0 w-2 ${STATUS[s].bar}`} aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{STATUS[s].label}</h2>
              <p className="mt-0.5 text-base font-semibold text-slate-800">{STATUS[s].ringkas}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{STATUS[s].pemicu}</p>
              {kini && <p className="mt-2 inline-block rounded-md bg-navy-900 px-2.5 py-1 text-sm font-semibold text-white">Status sekarang</p>}
            </div>
            <div>
              <Langkah status={s} />
              {s === "awas" && (
                <Link href="/jemput" className="mt-5 inline-flex min-h-[48px] items-center rounded-xl bg-brand-500 px-5 text-base font-bold text-white transition-colors hover:bg-brand-600">
                  Minta jemput
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
