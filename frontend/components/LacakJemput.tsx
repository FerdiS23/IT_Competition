"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CircleCheck,
  CircleX,
  Clock,
  Copy,
  House,
  LoaderCircle,
  MapPin,
  RefreshCw,
  Tent,
  Boat,
  TriangleAlert,
  Users,
} from "@/components/ikon";
import { api, ApiError, type StatusJemput } from "@/lib/api";

const INTERVAL_PERBARUI = 20_000; // 20 detik

const TAHAP = [
  { status: "diterima", label: "Diterima", ikon: Check },
  { status: "menuju_lokasi", label: "Tim menuju lokasi", ikon: Boat },
  { status: "berhasil_dievakuasi", label: "Berhasil dievakuasi", ikon: Tent },
] as const;

const PESAN_STATUS: Record<StatusJemput["status"], { judul: string; isi: string; warna: string }> = {
  diterima: {
    judul: "Permintaanmu sudah diterima tim.",
    isi: "Tim evakuasi, Ketua RT, dan kelurahan sudah menerima permintaan ini. Tetap di tempat yang aman dan tinggi, dan pastikan HP tetap aktif.",
    warna: "border-blue-200 bg-blue-50 text-blue-900",
  },
  menuju_lokasi: {
    judul: "Tim sedang menuju lokasimu.",
    isi: "Siapkan dokumen penting dan obat-obatan. Beri tanda dari jendela atau atap (kain terang atau senter) agar mudah terlihat.",
    warna: "border-orange-200 bg-orange-50 text-orange-900",
  },
  berhasil_dievakuasi: {
    judul: "Evakuasi selesai.",
    isi: "Kamu sudah dibawa ke posko pengungsian. Laporkan kebutuhan mendesak kepada petugas posko.",
    warna: "border-emerald-200 bg-emerald-50 text-emerald-900",
  },
  dibatalkan: {
    judul: "Permintaan ini dibatalkan.",
    isi: "Jika masih membutuhkan jemputan, kirim permintaan baru atau hubungi 112.",
    warna: "border-slate-200 bg-slate-50 text-slate-800",
  },
};

const TIPS_MENUNGGU = [
  "Matikan listrik dari meteran jika air sudah masuk rumah.",
  "Naik ke lantai atau tempat paling tinggi, jauhi arus air.",
  "Hemat baterai HP: kecilkan layar dan tutup aplikasi lain.",
  "Jangan berjalan menembus arus, tunggu tim datang.",
];

export default function LacakJemput({ kode, baru }: { kode: string; baru: boolean }) {
  const [data, setData] = useState<StatusJemput | null>(null);
  const [galat, setGalat] = useState<{ pesan: string; status: number } | null>(null);
  const [memuat, setMemuat] = useState(true);
  const [terakhir, setTerakhir] = useState<Date | null>(null);
  const [disalin, setDisalin] = useState(false);

  const muat = useCallback(async () => {
    setMemuat(true);
    try {
      const hasil = await api<StatusJemput>(`/jemput/${encodeURIComponent(kode)}`);
      setData(hasil);
      setGalat(null);
      setTerakhir(new Date());
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError("Terjadi kesalahan.", 0);
      setGalat({ pesan: e.message, status: e.status });
    } finally {
      setMemuat(false);
    }
  }, [kode]);

  useEffect(() => {
    muat();
    const id = setInterval(muat, INTERVAL_PERBARUI);
    return () => clearInterval(id);
  }, [muat]);

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(kode);
      setDisalin(true);
      setTimeout(() => setDisalin(false), 2000);
    } catch {
      /* clipboard tidak tersedia, abaikan */
    }
  };

  // Kode tidak ditemukan
  if (galat?.status === 404 && !data) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-500">
          <CircleX className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Kode {kode} tidak ditemukan</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{galat.pesan}</p>
        <Link href="/jemput" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Jemput Evakuasi
        </Link>
      </div>
    );
  }

  const urutan = data ? TAHAP.findIndex((t) => t.status === data.status) : -1;
  const pesan = data ? PESAN_STATUS[data.status] : null;
  const selesai = data?.status === "berhasil_dievakuasi" || data?.status === "dibatalkan";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="space-y-5">
        {/* Kode lacak */}
        <section className="rounded-2xl bg-navy-900 p-5 text-white shadow-sm sm:p-6">
          {baru && (
            <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200">
              <CircleCheck className="h-3.5 w-3.5" /> Permintaan terkirim
            </p>
          )}
          <p className="text-sm font-medium text-slate-200">Kode lacak</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <span className="text-3xl font-extrabold tracking-wide sm:text-4xl">{kode}</span>
            <button
              type="button"
              onClick={salin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20"
            >
              {disalin ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {disalin ? "Tersalin" : "Salin kode"}
            </button>
          </div>
          <p className="mt-2 text-sm text-blue-100">Simpan kode ini. Halaman ini bisa dibuka lagi kapan saja untuk melihat status jemputan.</p>
        </section>

        {!data && memuat && (
          <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
            <LoaderCircle className="h-4 w-4 animate-spin" /> Memuat status...
          </div>
        )}

        {galat && !data && galat.status !== 404 && (
          <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700" role="alert">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              {galat.pesan}{" "}
              <button type="button" onClick={muat} className="underline">Coba lagi</button>
            </span>
          </div>
        )}

        {data && pesan && (
          <>
            {/* Status saat ini */}
            <section className={`rounded-2xl border p-4 sm:p-5 ${pesan.warna}`} aria-live="polite">
              <p className="text-base font-bold">{pesan.judul}</p>
              <p className="mt-1 text-sm leading-relaxed opacity-90">{pesan.isi}</p>
              {data.status === "diterima" && (
                <p className="mt-2 text-sm font-semibold">Sambil menunggu, kamu juga bisa menghubungi 112 atau BPBD Makassar.</p>
              )}
            </section>

            {/* Tahapan */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-bold text-slate-900">Status penjemputan</h2>
                <button
                  type="button"
                  onClick={muat}
                  disabled={memuat}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${memuat ? "animate-spin" : ""}`} />
                  Perbarui
                </button>
              </div>

              {data.status !== "dibatalkan" && (
                <ol className="mt-5 grid grid-cols-3 gap-2">
                  {TAHAP.map((t, i) => {
                    const lewat = i <= urutan;
                    const kini = i === urutan;
                    const Ikon = t.ikon;
                    return (
                      <li key={t.status} className="relative flex flex-col items-center text-center">
                        {i > 0 && (
                          <span className={`absolute right-1/2 top-5 h-1 w-full -translate-y-1/2 ${i <= urutan ? "bg-emerald-500" : "bg-slate-200"}`} aria-hidden />
                        )}
                        <span
                          className={`relative grid h-10 w-10 place-items-center rounded-full border-2 ${
                            lewat ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-200 bg-white text-slate-500"
                          } ${kini && !selesai ? "ring-4 ring-emerald-100" : ""}`}
                        >
                          <Ikon className="h-[18px] w-[18px]" />
                        </span>
                        <span className={`mt-2 text-xs font-semibold sm:text-sm ${lewat ? "text-slate-900" : "text-slate-500"}`}>{t.label}</span>
                      </li>
                    );
                  })}
                </ol>
              )}

              <h3 className="mt-6 text-sm font-bold text-slate-900">Riwayat</h3>
              <ul className="mt-3 space-y-3 border-l-2 border-slate-100 pl-4">
                {[...data.riwayat].reverse().map((r, i) => (
                  <li key={`${r.status}-${r.waktu}-${i}`} className="relative">
                    <span className={`absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-white ${i === 0 ? "bg-emerald-500" : "bg-slate-300"}`} />
                    <p className="text-sm font-semibold text-slate-900">
                      {r.label} <span className="font-normal text-slate-500">· {r.waktu}</span>
                    </p>
                    {r.catatan && <p className="text-sm text-slate-600">{r.catatan}</p>}
                  </li>
                ))}
              </ul>

              {terakhir && (
                <p className="mt-5 flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  Diperbarui otomatis tiap 20 detik · terakhir{" "}
                  {terakhir.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </p>
              )}
            </section>
          </>
        )}
      </div>

      <aside className="space-y-5 lg:sticky lg:top-6">
        {data && (
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h2 className="text-sm font-bold text-slate-900">Rincian permintaan</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                <div>
                  <dt className="text-xs text-slate-500">Alamat / patokan</dt>
                  <dd className="font-medium text-slate-900">{data.alamatPatokan}</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <Users className="h-4 w-4 shrink-0 text-slate-500" />
                <div>
                  <dt className="text-xs text-slate-500">Jumlah orang</dt>
                  <dd className="font-medium text-slate-900">{data.jumlahOrang} orang</dd>
                </div>
              </div>
              <div className="flex gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-slate-500" />
                <div>
                  <dt className="text-xs text-slate-500">Dikirim</dt>
                  <dd className="font-medium text-slate-900">{data.dibuat}</dd>
                </div>
              </div>
              {data.posko && (
                <div className="flex gap-2.5">
                  <House className="h-4 w-4 shrink-0 text-emerald-600" />
                  <div>
                    <dt className="text-xs text-slate-500">Posko tujuan</dt>
                    <dd className="font-medium text-slate-900">{data.posko.nama}</dd>
                    {data.posko.alamat && <dd className="text-xs text-slate-500">{data.posko.alamat}</dd>}
                  </div>
                </div>
              )}
            </dl>
          </section>
        )}

        {!selesai && (
          <section className="rounded-2xl border border-amber-100 bg-amber-50/70 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-slate-900">Selagi menunggu tim</h2>
            <ul className="mt-2.5 space-y-2">
              {TIPS_MENUNGGU.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-slate-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                  {t}
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}
