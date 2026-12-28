"use client";

import Link from "next/link";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { LABEL_STATUS, WARNA_CEK, type LaporanPetugas, type StatusBanjir, type WargaRentan } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import { useData } from "./useData";
import { JudulHalaman, Kartu, Lencana, BarisStat, Memuat, Stat } from "./ui";

const URUTAN = { normal: 0, waspada: 1, siaga: 2, awas: 3 } as const;

export default function RingkasanWilayah() {
  const { petugas } = usePanel();
  const laporan = useData<LaporanPetugas[]>("/rt/laporan", 60_000);
  const warga = useData<WargaRentan[]>("/warga-rentan", 60_000);
  const zona = useData<{ rw: string; status: StatusBanjir }[]>("/zona-rw", 60_000);

  const wilayah = petugas.rt ? `${petugas.rt.nama} ${petugas.rw?.nama ?? ""}` : petugas.rw?.nama ?? "wilayahmu";
  const menunggu = laporan.data?.filter((l) => l.status === "menunggu") ?? [];
  const butuhJemput = warga.data?.filter((w) => w.statusCek === "butuh_jemput") ?? [];
  const belumDicek = warga.data?.filter((w) => w.statusCek === "belum") ?? [];
  const status = zona.data?.find((z) => z.rw === petugas.rw?.nama)?.status ?? "normal";
  const statusSiaga = URUTAN[status] >= URUTAN.siaga;

  if (laporan.memuat && warga.memuat && !laporan.data && !warga.data) return <Memuat />;

  return (
    <>
      <JudulHalaman judul={`Ringkasan ${wilayah}`} deskripsi="Hal yang perlu kamu tangani hari ini sebagai pengurus wilayah." />

      {statusSiaga && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            <span className="font-bold">{petugas.rw?.nama ?? "Wilayahmu"} berstatus {LABEL_STATUS[status]}.</span> Cek kondisi warga rentan sekarang dan dahulukan lansia, bayi, ibu hamil, serta penyandang disabilitas.
          </p>
        </div>
      )}

      <BarisStat>
        <Stat label="Laporan menunggu" href="/admin/laporan" nilai={menunggu.length} keterangan="Perlu diverifikasi" sorot={menunggu.length > 0} />
        <Stat label="Warga rentan" href="/admin/warga-rentan" nilai={warga.data?.length ?? "-"} keterangan="Terdaftar di wilayahmu" />
        <Stat label="Belum dicek" href="/admin/warga-rentan" nilai={belumDicek.length} keterangan="Saat status Siaga/Awas" sorot={statusSiaga && belumDicek.length > 0} />
        <Stat label="Status wilayah" href="/admin/laporan" nilai={LABEL_STATUS[status]} keterangan="Dari laporan terverifikasi" />
      </BarisStat>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Kartu>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Laporan perlu diverifikasi</h2>
            <Link href="/admin/laporan" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
              Buka semua
            </Link>
          </div>
          {menunggu.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
              <CircleCheck className="h-4 w-4" /> Semua laporan sudah ditangani.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {menunggu.slice(0, 4).map((l) => (
                <li key={l.id} className="py-2.5">
                  <p className="text-sm font-semibold text-slate-900">
                    {l.jenis === "genangan" ? `Genangan ${l.ketinggianLabel?.toLowerCase() ?? ""}` : "Saluran tersumbat"} · {l.rt} {l.rw}
                  </p>
                  <p className="truncate text-xs text-slate-500">{l.deskripsi ?? "Tanpa keterangan"} · {l.waktu}</p>
                </li>
              ))}
            </ul>
          )}
        </Kartu>

        <Kartu>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Warga rentan perlu perhatian</h2>
            <Link href="/admin/warga-rentan" className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 underline-offset-4 hover:underline">
              Cek kondisi
            </Link>
          </div>
          {butuhJemput.length + belumDicek.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
              <CircleCheck className="h-4 w-4" /> Semua warga rentan sudah dicek.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {[...butuhJemput, ...belumDicek].slice(0, 5).map((w) => (
                <li key={w.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-900">{w.namaKk}</span>
                    <span className="block truncate text-xs text-slate-500">{w.kategoriLabel.join(", ")} · {w.rt}</span>
                  </span>
                  <Lencana warna={WARNA_CEK[w.statusCek]}>{w.statusCekLabel}</Lencana>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}
