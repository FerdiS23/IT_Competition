"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { LABEL_STATUS, WARNA_STATUS, type DashboardKelurahan as Data } from "@/lib/admin";
import { useData } from "./useData";
import { STATUS } from "@/lib/status";
import { BarisStat, GagalMuat, JudulHalaman, Kartu, Lencana, Memuat, Stat, Tombol } from "./ui";

export default function DashboardKelurahan() {
  const { data, galat, memuat, muatUlang } = useData<Data>("/kelurahan/dashboard", 60_000);

  return (
    <>
      <JudulHalaman
        judul="Dashboard Kelurahan"
        deskripsi="Gambaran seluruh wilayah Kelurahan Katimbang: status banjir, evakuasi, posko, dan laporan warga."
        aksi={
          <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>
            Perbarui
          </Tombol>
        }
      />

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}

      {data && (
        <div className="space-y-5">
          <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 pl-8">
            <span className={`absolute inset-y-0 left-0 w-3 ${STATUS[data.statusUtama].bar}`} aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900">Status banjir: {LABEL_STATUS[data.statusUtama]}</h2>
            <p className="mt-1 max-w-[70ch] text-sm leading-relaxed text-slate-700">
              {data.statusUtama === "normal"
                ? "Belum ada genangan terverifikasi. Periksa laporan yang masih menunggu."
                : "Peringatan sudah dikirim ke RT/RW terdampak. Pantau permintaan jemput dan kapasitas posko."}
            </p>
          </section>

          <BarisStat>
            <Stat
              label="Permintaan jemput aktif"
              nilai={data.jemput.diterima + data.jemput.menujuLokasi}
              keterangan={`${data.jemput.diterima} belum dijemput, ${data.jemput.menujuLokasi} di jalan`}
              href="/admin/evakuasi"
              sorot={data.jemput.diterima > 0}
            />
            <Stat label="Laporan menunggu" nilai={data.laporanMenunggu} keterangan="Perlu diverifikasi" href="/admin/laporan" sorot={data.laporanMenunggu > 0} />
            <Stat
              label="Warga rentan belum dicek"
              nilai={data.wargaRentan.belumDicek}
              keterangan={`Dari ${data.wargaRentan.total} orang, ${data.wargaRentan.butuhJemput} butuh jemput`}
              href="/admin/warga-rentan"
              sorot={data.wargaRentan.butuhJemput > 0}
            />
            <Stat label="Pengungsi di posko" nilai={data.totalPengungsi} keterangan={`Masih muat ${data.sisaKapasitas} orang`} href="/admin/posko" />
          </BarisStat>

            <Kartu>
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">Rekap banjir per RW</h2>
                <Link href="/admin/kejadian" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
                  Semua kejadian
                </Link>
              </div>
              <p className="mt-0.5 text-sm text-slate-600">Dasar perencanaan pencegahan: RW mana yang paling sering banjir dan apa penyebabnya.</p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs text-slate-500">
                      <th className="py-2 pr-3 font-semibold">RW</th>
                      <th className="py-2 pr-3 font-semibold">Status kini</th>
                      <th className="py-2 pr-3 text-right font-semibold">Kejadian</th>
                      <th className="py-2 pr-3 text-right font-semibold">Rumah terdampak</th>
                      <th className="py-2 pr-3 text-right font-semibold">Dievakuasi</th>
                      <th className="py-2 font-semibold">Penyebab terbanyak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.rekapRw.map((r) => (
                      <tr key={r.rw} className="border-b border-slate-50 last:border-0">
                        <td className="py-3.5 pr-3 font-semibold text-slate-900">{r.rw}</td>
                        <td className="py-3.5 pr-3">
                          <Lencana warna={WARNA_STATUS[r.status]}>{LABEL_STATUS[r.status]}</Lencana>
                        </td>
                        <td className="py-3.5 pr-3 text-right tabular-nums">{r.jumlahKejadian}</td>
                        <td className="py-3.5 pr-3 text-right tabular-nums">{r.rumahTerdampak}</td>
                        <td className="py-3.5 pr-3 text-right tabular-nums">{r.totalEvakuasi}</td>
                        <td className="py-3.5 text-slate-600">{r.penyebabTerbanyak ?? "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Kartu>
        </div>
      )}
    </>
  );
}
