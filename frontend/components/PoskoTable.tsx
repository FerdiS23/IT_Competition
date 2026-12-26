
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  Navigation,
  Search,
  Tent,
  Users,
  X,
} from "lucide-react";
import { POSKO, type StatusPosko } from "@/lib/data";

type FilterStatus = "semua" | StatusPosko;

const STATUS_POSKO: Record<
  StatusPosko,
  { label: string; dot: string; teks: string; bar: string; bg: string }
> = {
  buka: {
    label: "Tersedia",
    dot: "bg-emerald-500",
    teks: "text-emerald-700",
    bar: "bg-emerald-500",
    bg: "bg-emerald-50",
  },
  "hampir-penuh": {
    label: "Hampir penuh",
    dot: "bg-amber-500",
    teks: "text-amber-700",
    bar: "bg-amber-500",
    bg: "bg-amber-50",
  },
  penuh: {
    label: "Penuh",
    dot: "bg-red-500",
    teks: "text-red-700",
    bar: "bg-red-500",
    bg: "bg-red-50",
  },
};

function Terisi({
  terisi,
  kapasitas,
  bar,
}: {
  terisi: number;
  kapasitas: number;
  bar: string;
}) {
  const persen =
    kapasitas > 0
      ? Math.min(100, Math.round((terisi / kapasitas) * 100))
      : 0;

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-900">
          {terisi}/{kapasitas}
        </span>
        <span className="text-xs font-medium text-slate-400">
          {persen}% terisi
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Kapasitas terisi ${persen} persen`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ${bar}`}
          style={{ width: `${persen}%` }}
        />
      </div>
    </div>
  );
}

export default function PoskoTable({
  className = "",
}: {
  className?: string;
}) {
  const [filter, setFilter] = useState<FilterStatus>("semua");
  const [pencarian, setPencarian] = useState("");
  const [poskoTerpilih, setPoskoTerpilih] = useState<
    (typeof POSKO)[number] | null
  >(null);
  const daftarRef = useRef<HTMLDivElement>(null);

  const ringkasan = useMemo(() => {
    const totalKapasitas = POSKO.reduce(
      (total, p) => total + p.kapasitas,
      0
    );
    const totalTerisi = POSKO.reduce(
      (total, p) => total + p.terisi,
      0
    );

    return {
      jumlah: POSKO.length,
      tersedia: POSKO.filter((p) => p.status === "buka").length,
      hampirPenuh: POSKO.filter(
        (p) => p.status === "hampir-penuh"
      ).length,
      penuh: POSKO.filter((p) => p.status === "penuh").length,
      kapasitas: totalKapasitas,
      terisi: totalTerisi,
      sisa: Math.max(0, totalKapasitas - totalTerisi),
      persen:
        totalKapasitas > 0
          ? Math.round((totalTerisi / totalKapasitas) * 100)
          : 0,
    };
  }, []);

  const daftar = useMemo(() => {
    return POSKO.filter((p) => {
      const cocokStatus = filter === "semua" || p.status === filter;
      const kata = pencarian.toLowerCase();
      const cocokNama =
        p.nama.toLowerCase().includes(kata) ||
        p.rw.toLowerCase().includes(kata) ||
        p.jarak.toLowerCase().includes(kata);

      return cocokStatus && cocokNama;
    });
  }, [filter, pencarian]);

  const buatArah = (p: (typeof POSKO)[number]) => {
    const tujuan = `${p.nama}, ${p.rw}, Kelurahan Katimbang, Makassar, Sulawesi Selatan`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(tujuan)}`;
  };

  const tampilkanSemua = () => {
    setFilter("semua");
    setPencarian("");
    daftarRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      id="posko"
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6 ${className}`}
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <Tent className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Posko Pengungsian
            </h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Pantau ketersediaan tempat pengungsian di sekitar Katimbang.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={tampilkanSemua}
          className="inline-flex items-center gap-1 self-start text-xs font-bold text-sky-700 transition hover:text-sky-900 sm:self-center"
        >
          Tampilkan semua
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-medium text-slate-500">
            Total posko
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {ringkasan.jumlah}
          </p>
          <p className="text-[11px] text-slate-400">Lokasi</p>
        </div>

        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
          <p className="text-[11px] font-medium text-emerald-700">
            Tersedia
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {ringkasan.tersedia}
          </p>
          <p className="text-[11px] text-emerald-600">Posko</p>
        </div>

        <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3">
          <p className="text-[11px] font-medium text-amber-700">
            Hampir penuh
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-700">
            {ringkasan.hampirPenuh}
          </p>
          <p className="text-[11px] text-amber-600">Posko</p>
        </div>

        <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3">
          <p className="text-[11px] font-medium text-sky-700">
            Sisa kapasitas
          </p>
          <p className="mt-1 text-2xl font-extrabold text-sky-700">
            {ringkasan.sisa}
          </p>
          <p className="text-[11px] text-sky-600">Tempat</p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Kapasitas seluruh posko
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Perbandingan jumlah pengungsi dan daya tampung.
            </p>
          </div>
          <span className="rounded-lg bg-sky-50 px-3 py-1.5 text-sm font-bold text-sky-700">
            {ringkasan.persen}% terisi
          </span>
        </div>

        <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="bg-sky-600 transition-all duration-500"
            style={{ width: `${ringkasan.persen}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-sky-600" />
            Terisi: {ringkasan.terisi} orang
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-600">
            <span className="h-2 w-2 rounded-full bg-slate-200" />
            Tersisa: {ringkasan.sisa} tempat
          </span>
        </div>
      </div>

      <div ref={daftarRef} className="mt-5 scroll-mt-24">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-sm font-bold text-slate-800">
            Daftar Posko
          </h3>

          <div className="relative w-full sm:max-w-[230px]">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={pencarian}
              onChange={(e) => setPencarian(e.target.value)}
              placeholder="Cari nama posko atau RW..."
              aria-label="Cari posko"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["semua", "Semua"],
              ["buka", "Tersedia"],
              ["hampir-penuh", "Hampir penuh"],
              ["penuh", "Penuh"],
            ] as [FilterStatus, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                filter === value
                  ? "bg-navy-900 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wide text-slate-400">
                <th className="pb-3 pr-4">Lokasi posko</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="w-[180px] pb-3 pr-4">Kapasitas</th>
                <th className="pb-3 pr-4">Kebutuhan</th>
                <th className="pb-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {daftar.map((p) => {
                const s = STATUS_POSKO[p.status];

                return (
                  <tr key={p.id} className="transition hover:bg-slate-50/80">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white">
                          <Tent className="h-[18px] w-[18px]" />
                        </span>
                        <div>
                          <p className="font-bold text-slate-800">
                            {p.nama}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {p.rw} · {p.jarak}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${s.bg} ${s.teks}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <Terisi
                        terisi={p.terisi}
                        kapasitas={p.kapasitas}
                        bar={s.bar}
                      />
                    </td>
                    <td className="py-4 pr-4">
                      <div className="flex max-w-[150px] flex-wrap gap-1.5">
                        {p.kebutuhan.map((k) => (
                          <span
                            key={k}
                            className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPoskoTerpilih(p)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                          Detail
                        </button>
                        <a
                          href={buatArah(p)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-2 text-xs font-bold text-sky-700 transition hover:bg-sky-100"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Arah
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-3 md:hidden">
          {daftar.map((p) => {
            const s = STATUS_POSKO[p.status];

            return (
              <article
                key={p.id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy-900 text-white">
                      <Tent className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900">
                        {p.nama}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {p.rw} · {p.jarak}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${s.bg} ${s.teks}`}
                  >
                    {s.label}
                  </span>
                </div>

                <div className="mt-4">
                  <Terisi
                    terisi={p.terisi}
                    kapasitas={p.kapasitas}
                    bar={s.bar}
                  />
                </div>

                <div className="mt-3">
                  <p className="mb-2 text-[11px] font-semibold text-slate-500">
                    Kebutuhan mendesak
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.kebutuhan.map((k) => (
                      <span
                        key={k}
                        className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {k}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPoskoTerpilih(p)}
                    className="rounded-lg border border-slate-200 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                  >
                    Lihat detail
                  </button>
                  <a
                    href={buatArah(p)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 py-2.5 text-xs font-bold text-white transition hover:bg-sky-700"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Petunjuk arah
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {daftar.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center">
            <Search className="mx-auto h-7 w-7 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">
              Posko tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba gunakan kata kunci atau filter yang berbeda.
            </p>
            <button
              type="button"
              onClick={tampilkanSemua}
              className="mt-3 text-xs font-bold text-sky-700 hover:text-sky-900"
            >
              Reset pencarian
            </button>
          </div>
        )}
      </div>

      {poskoTerpilih && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPoskoTerpilih(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="posko-detail-title"
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Tent className="h-5 w-5" />
                </span>
                <div>
                  <h3
                    id="posko-detail-title"
                    className="font-bold text-slate-900"
                  >
                    Detail Posko
                  </h3>
                  <p className="text-xs text-slate-500">
                    Informasi kapasitas dan kebutuhan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPoskoTerpilih(null)}
                aria-label="Tutup detail"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-base font-bold text-slate-900">
                {poskoTerpilih.nama}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {poskoTerpilih.rw} · {poskoTerpilih.jarak}
              </p>
              <span
                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  STATUS_POSKO[poskoTerpilih.status].bg
                } ${STATUS_POSKO[poskoTerpilih.status].teks}`}
              >
                {STATUS_POSKO[poskoTerpilih.status].label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-3">
                <Users className="h-4 w-4 text-sky-600" />
                <p className="mt-2 text-xs text-slate-500">Pengungsi</p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">
                  {poskoTerpilih.terisi} orang
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-3">
                <Tent className="h-4 w-4 text-emerald-600" />
                <p className="mt-2 text-xs text-slate-500">Kapasitas</p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">
                  {poskoTerpilih.kapasitas} orang
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-700">
                Kebutuhan mendesak
              </p>
              <div className="flex flex-wrap gap-2">
                {poskoTerpilih.kebutuhan.map((k) => (
                  <span
                    key={k}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {k}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={buatArah(poskoTerpilih)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-sky-700"
            >
              <Navigation className="h-4 w-4" />
              Buka petunjuk arah
            </a>
          </div>
        </div>
      )}

      <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-400">
        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Kapasitas dan status posko mengikuti data yang tersedia pada sistem.
          Pastikan informasi diperbarui oleh petugas sebelum digunakan untuk
          mengambil keputusan evakuasi.
        </p>
      </div>
    </section>
  );
}
