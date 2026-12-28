import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy } from "@/components/ikon";
import PageHeader from "@/components/PageHeader";
import FormLapor from "@/components/FormLapor";
import LaporanSaya from "@/components/LaporanSaya";

export const metadata: Metadata = { title: "Lapor Genangan · SiagaGenang" };

const ALUR = [
  { judul: "Kamu melapor", isi: "Genangan atau saluran tersumbat, lengkap dengan lokasi dan foto." },
  { judul: "Ketua RT memverifikasi", isi: "Laporan dicek kebenarannya sebelum tampil di peta." },
  { judul: "Diteruskan berjenjang", isi: "RW dan kelurahan menindaklanjuti, misalnya kerja bakti atau pengerukan." },
];

export default function Halaman() {
  return (
    <>
      <PageHeader
        judul="Lapor Genangan"
        deskripsi="Laporkan genangan atau saluran tersumbat di lingkunganmu agar segera ditindaklanjuti RT/RW. Tidak perlu login."
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="min-w-0 space-y-5">
          <LaporanSaya />
          <FormLapor />
        </div>

        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-base font-bold text-slate-900">Ke mana laporanmu pergi?</h2>
            <ol className="mt-3 space-y-3">
              {ALUR.map((a, i) => (
                <li key={a.judul} className="flex gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-slate-200 text-xs font-bold text-slate-900">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{a.judul}</span>
                    <span className="block text-sm leading-relaxed text-slate-600">{a.isi}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4 sm:p-5">
            <h2 className="text-base font-bold text-slate-900">Ada orang yang terjebak?</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              Formulir ini untuk laporan lingkungan. Jika ada warga yang tidak bisa keluar rumah, gunakan Jemput Evakuasi agar tim langsung bergerak.
            </p>
            <Link href="/jemput" className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-600">
              <LifeBuoy isi className="h-6 w-6" /> Minta jemput
            </Link>
          </section>
        </aside>
      </div>
    </>
  );
}
