
"use client";

import { useState } from "react";
import {
  Droplets,
  Gauge,
  Layers,
  Map,
  Maximize2,
  Tent,
  X,
  MapPin,
  Info,
} from "lucide-react";
import { POSKO, POS_PANTAU, WILAYAH, ZONA_RW } from "@/lib/data";
import { STATUS, URUTAN_STATUS } from "@/lib/status";

const ZONA_BENTUK: Record<string, { d: string; label: [number, number] }> = {
  "RW 01": { d: "M0 0 H210 L195 170 L0 180 Z", label: [100, 128] },
  "RW 02": { d: "M210 0 H420 L405 160 L195 170 Z", label: [300, 50] },
  "RW 03": { d: "M420 0 H600 V175 L405 160 Z", label: [520, 62] },
  "RW 04": { d: "M0 180 L195 170 L215 340 H0 Z", label: [56, 300] },
  "RW 05": { d: "M195 170 L405 160 L420 340 H215 Z", label: [300, 318] },
  "RW 06": { d: "M405 160 L600 175 V340 H420 Z", label: [560, 196] },
};

const SUNGAI = "M -10 60 C 120 40, 170 140, 280 150 S 430 230, 610 300";

const POSISI_POS_PANTAU: Record<string, [number, number]> = {
  P1: [60, 61],
  P2: [280, 150],
  P3: [448, 220],
};

const POSISI_POSKO: Record<string, [number, number]> = {
  K1: [118, 236],
  K2: [318, 262],
  K3: [330, 92],
  K4: [515, 108],
};

const GENANGAN: [number, number][] = [
  [170, 205],
  [245, 196],
  [352, 222],
  [420, 268],
  [478, 292],
  [548, 304],
];

const LAPISAN = [
  { id: "zona", label: "Zona RW", ikon: Layers },
  { id: "genangan", label: "Genangan", ikon: Droplets },
  { id: "posko", label: "Posko", ikon: Tent },
  { id: "pantau", label: "Pos Pantau", ikon: Gauge },
] as const;

type IdLapisan = (typeof LAPISAN)[number]["id"];

export default function PetaRingkas() {
  const [aktif, setAktif] = useState<Record<IdLapisan, boolean>>({
    zona: true,
    genangan: true,
    posko: true,
    pantau: true,
  });

  const [detail, setDetail] = useState<{
    judul: string;
    keterangan: string;
    status?: string;
    warna?: string;
  } | null>(null);

  const jumlahPerhatian = ZONA_RW.filter(
    (z) => STATUS[z.status].level >= 2
  ).length;

  const pilihDetail = (
    judul: string,
    keterangan: string,
    status?: string,
    warna?: string
  ) => {
    setDetail({ judul, keterangan, status, warna });
  };

  return (
    <section
      id="peta"
      className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <Map className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                Peta Wilayah {WILAYAH.kelurahan}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Peta aktif
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Informasi kondisi RW, genangan, posko, dan titik pemantauan.
            </p>
          </div>
        </div>

        <a
          href="/peta"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          Peta Lengkap
        </a>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          <p className="text-[10px] font-medium text-slate-500">Wilayah</p>
          <p className="mt-1 text-lg font-bold text-slate-900">6 RW</p>
          <p className="text-[10px] text-slate-400">Terpantau</p>
        </div>
        <div className="rounded-xl border border-orange-100 bg-orange-50/70 p-3">
          <p className="text-[10px] font-medium text-orange-700">Perlu perhatian</p>
          <p className="mt-1 text-lg font-bold text-orange-700">
            {jumlahPerhatian} RW
          </p>
          <p className="text-[10px] text-orange-600/70">Waspada ke atas</p>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <p className="text-[10px] font-medium text-blue-700">Genangan</p>
          <p className="mt-1 text-lg font-bold text-blue-700">
            {GENANGAN.length} titik
          </p>
          <p className="text-[10px] text-blue-600/70">Terdeteksi</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-slate-700">
          Lapisan informasi
        </p>
        <p className="text-[10px] text-slate-400">
          Pilih informasi peta
        </p>
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {LAPISAN.map(({ id, label, ikon: Ikon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={aktif[id]}
            onClick={() => {
              setAktif((a) => ({ ...a, [id]: !a[id] }));
              setDetail(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-semibold transition ${
              aktif[id]
                ? "bg-navy-900 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Ikon className="h-3.5 w-3.5" />
            {label}
            <span
              className={`ml-0.5 h-1.5 w-1.5 rounded-full ${
                aktif[id] ? "bg-emerald-400" : "bg-slate-300"
              }`}
            />
          </button>
        ))}
      </div>

      <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200 bg-[#edf4fa]">
        <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-lg border border-white/80 bg-white/90 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Peta kondisi wilayah
        </div>

        <svg
          viewBox="0 0 600 340"
          className="block h-auto w-full"
          role="img"
          aria-label={`Peta skematik Kelurahan ${WILAYAH.kelurahan}. Pilih objek peta untuk melihat informasi.`}
        >
          <defs>
            <pattern
              id="grid-peta-ringkas"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M24 0 H0 V24"
                fill="none"
                stroke="#dbe6f1"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="600" height="340" fill="url(#grid-peta-ringkas)" />

          {aktif.zona &&
            ZONA_RW.map((z) => {
              const b = ZONA_BENTUK[z.rw];
              const warna = STATUS[z.status].hex;

              return (
                <g
                  key={z.rw}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Lihat informasi ${z.rw}`}
                  onClick={() =>
                    pilihDetail(
                      z.rw,
                      `Wilayah ${z.rw} di Kelurahan ${WILAYAH.kelurahan}.`,
                      STATUS[z.status].label,
                      warna
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pilihDetail(
                        z.rw,
                        `Wilayah ${z.rw} di Kelurahan ${WILAYAH.kelurahan}.`,
                        STATUS[z.status].label,
                        warna
                      );
                    }
                  }}
                >
                  <path
                    d={b.d}
                    fill={warna}
                    fillOpacity={detail?.judul === z.rw ? 0.38 : 0.22}
                    stroke="#ffffff"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    className="transition-all"
                  />
                  <text
                    x={b.label[0]}
                    y={b.label[1]}
                    textAnchor="middle"
                    className="map-label pointer-events-none"
                    fontSize="13"
                    fontWeight="800"
                    fill="#0f2a44"
                  >
                    {z.rw}
                  </text>
                  <text
                    x={b.label[0]}
                    y={b.label[1] + 15}
                    textAnchor="middle"
                    className="map-label pointer-events-none"
                    fontSize="10.5"
                    fontWeight="700"
                    fill={warna}
                  >
                    {STATUS[z.status].label}
                  </text>
                </g>
              );
            })}

          <path
            id="sungai-ringkas"
            d={SUNGAI}
            fill="none"
            stroke="#2563eb"
            strokeWidth={20}
            strokeLinecap="round"
            opacity={0.9}
          />
          <path
            d={SUNGAI}
            fill="none"
            stroke="#93c5fd"
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray="14 18"
          />
          <text
            fontSize="11"
            fontWeight="700"
            fill="#1e3a8a"
            className="map-label pointer-events-none"
            dy={-16}
          >
            <textPath href="#sungai-ringkas" startOffset="58%">
              {WILAYAH.sungai}
            </textPath>
          </text>

          {aktif.genangan &&
            GENANGAN.map(([x, y], index) => (
              <g
                key={`${x}-${y}`}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Titik genangan ${index + 1}`}
                onClick={() =>
                  pilihDetail(
                    `Titik Genangan ${index + 1}`,
                    "Titik genangan terpantau pada peta wilayah. Informasi detail lokasi mengikuti data laporan yang tersedia."
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    pilihDetail(
                      `Titik Genangan ${index + 1}`,
                      "Titik genangan terpantau pada peta wilayah. Informasi detail lokasi mengikuti data laporan yang tersedia."
                    );
                  }
                }}
              >
                <circle
                  cx={x}
                  cy={y}
                  r={11}
                  fill="#2563eb"
                  fillOpacity={0.14}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={6}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={2}
                />
              </g>
            ))}

          {aktif.pantau &&
            POS_PANTAU.map((p) => {
              const [x, y] = POSISI_POS_PANTAU[p.id];

              return (
                <g
                  key={p.id}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Lihat informasi ${p.nama}`}
                  onClick={() =>
                    pilihDetail(
                      p.nama,
                      `${p.lokasi}. Ketinggian air ${p.tinggiMeter} meter. ${p.perubahan}.`,
                      STATUS[p.status].label,
                      STATUS[p.status].hex
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pilihDetail(
                        p.nama,
                        `${p.lokasi}. Ketinggian air ${p.tinggiMeter} meter. ${p.perubahan}.`,
                        STATUS[p.status].label,
                        STATUS[p.status].hex
                      );
                    }
                  }}
                >
                  <rect
                    x={x - 16}
                    y={y - 16}
                    width={32}
                    height={32}
                    rx={8}
                    fill="#ffffff"
                    stroke={STATUS[p.status].hex}
                    strokeWidth={3}
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="800"
                    fill="#0f2a44"
                    className="pointer-events-none"
                  >
                    {p.id}
                  </text>
                </g>
              );
            })}

          {aktif.posko &&
            POSKO.map((k) => {
              const [x, y] = POSISI_POSKO[k.id];

              return (
                <g
                  key={k.id}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Lihat informasi posko ${k.id}`}
                  onClick={() =>
                    pilihDetail(
                      `Posko ${k.id}`,
                      "Titik lokasi posko pengungsian pada peta wilayah."
                    )
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      pilihDetail(
                        `Posko ${k.id}`,
                        "Titik lokasi posko pengungsian pada peta wilayah."
                      );
                    }
                  }}
                >
                  <circle
                    cx={x}
                    cy={y}
                    r={15}
                    fill="#f2601f"
                    stroke="#ffffff"
                    strokeWidth={3}
                  />
                  <path
                    d={`M${x - 7} ${y + 5} L${x} ${y - 7} L${x + 7} ${y + 5} Z`}
                    fill="#ffffff"
                  />
                  <path
                    d={`M${x - 1.8} ${y + 5} L${x} ${y + 1} L${x + 1.8} ${y + 5} Z`}
                    fill="#f2601f"
                  />
                </g>
              );
            })}
        </svg>
      </div>

      {detail && (
        <div className="mt-3 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white text-blue-600 shadow-sm">
            {detail.judul.startsWith("Titik") ? (
              <Droplets className="h-4 w-4" />
            ) : detail.judul.startsWith("Posko") ? (
              <Tent className="h-4 w-4" />
            ) : detail.judul.startsWith("Pos") ? (
              <Gauge className="h-4 w-4" />
            ) : (
              <MapPin className="h-4 w-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-bold text-slate-900">
                {detail.judul}
              </p>
              {detail.status && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                  style={{
                    color: detail.warna,
                    backgroundColor: `${detail.warna}18`,
                  }}
                >
                  {detail.status}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
              {detail.keterangan}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDetail(null)}
            aria-label="Tutup detail peta"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-4 border-t border-slate-100 pt-3">
        <p className="mb-2 text-[11px] font-semibold text-slate-700">
          Keterangan peta
        </p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
          {URUTAN_STATUS.map((s) => (
            <span
              key={s}
              className="inline-flex items-center gap-1.5 text-[10px] text-slate-600"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: STATUS[s].hex }}
              />
              {STATUS[s].label}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-600">
            <span className="h-2 w-2 rounded-full bg-blue-600" />
            Genangan
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-600">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Posko
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-600">
            <span className="h-2 w-2 rounded-sm border-2 border-slate-700 bg-white" />
            Pos pantau
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 p-2.5">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
        <p className="text-[10px] leading-relaxed text-slate-500">
          Peta ini merupakan gambaran skematik wilayah, bukan peta geografis
          berskala sebenarnya. Data titik dan kondisi mengikuti informasi yang
          tersedia.
        </p>
      </div>
    </section>
  );
}
