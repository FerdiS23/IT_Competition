"use client";

import { useMemo, useState } from "react";
import { Check, CircleCheck, Droplets, ImageIcon, MapPin, Phone, RefreshCw, Send, ThumbsUp, Trash2, X } from "@/components/ikon";
import {
  kirimJson,
  LABEL_LAPORAN,
  nomorTelepon,
  tautanPeta,
  WARNA_LAPORAN,
  type LaporanPetugas,
  type StatusLaporan,
} from "@/lib/admin";
import { usePanel } from "./AdminShell";
import ZonaLencana from "./ZonaLencana";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kosong, Lencana, Memuat, TabPil, Tombol } from "./ui";

const ALASAN_TOLAK = ["Foto tidak jelas", "Foto tidak sesuai lokasi", "Foto lama, bukan kejadian ini", "Laporan ganda", "Tidak ada genangan saat dicek"];

type Filter = StatusLaporan | "semua";
type Jenis = "semua" | "genangan" | "saluran";

// Tindakan yang tersedia untuk tiap status laporan
const TINDAKAN: Record<StatusLaporan, { ke: StatusLaporan; label: string; varian: "utama" | "hijau" | "bahaya" | "garis"; ikon: typeof Check }[]> = {
  menunggu: [
    { ke: "terverifikasi", label: "Verifikasi", varian: "hijau", ikon: Check },
    { ke: "ditolak", label: "Tolak", varian: "bahaya", ikon: X },
  ],
  terverifikasi: [
    { ke: "diteruskan", label: "Teruskan ke kelurahan", varian: "utama", ikon: Send },
    { ke: "selesai", label: "Tandai selesai", varian: "garis", ikon: CircleCheck },
  ],
  diteruskan: [{ ke: "selesai", label: "Tandai selesai", varian: "hijau", ikon: CircleCheck }],
  ditolak: [],
  selesai: [],
};

const PESAN_SUKSES: Record<StatusLaporan, string> = {
  menunggu: "",
  terverifikasi: "Laporan diverifikasi. Tampil di peta, dan warga di jalan berikutnya diperingatkan.",
  ditolak: "Laporan ditolak.",
  diteruskan: "Laporan diteruskan ke kelurahan.",
  selesai: "Laporan ditandai selesai ditangani.",
};

function KartuLaporan({ l, onUbah }: { l: LaporanPetugas; onUbah: (l: LaporanPetugas, ke: StatusLaporan) => Promise<void> }) {
  const [proses, setProses] = useState<StatusLaporan | null>(null);
  const peta = tautanPeta(l.lat, l.lng);
  const IkonJenis = l.jenis === "genangan" ? Droplets : Trash2;

  const ubah = async (ke: StatusLaporan) => {
    setProses(ke);
    await onUbah(l, ke);
    setProses(null);
  };

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:p-5">
      {l.foto ? (
        <a href={l.foto} target="_blank" rel="noreferrer" className="block shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={l.foto} alt="Foto dari pelapor" className="h-56 w-full rounded-xl object-cover sm:h-44 sm:w-56" />
          <span className="mt-1 block text-center text-xs font-semibold text-blue-700">Perbesar foto</span>
        </a>
      ) : (
        <div className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-50 p-4 text-center text-xs font-semibold text-amber-800 sm:h-44 sm:w-56 sm:flex-col">
          <ImageIcon className="h-6 w-6" />
          Tanpa foto. Cek langsung ke lokasi sebelum memverifikasi.
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`grid h-8 w-8 place-items-center rounded-lg ${l.jenis === "genangan" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>
            <IkonJenis className="h-5 w-5" />
          </span>
          <h3 className="text-sm font-bold text-slate-900">
            {l.jenis === "genangan" ? `Genangan ${l.ketinggianLabel?.toLowerCase() ?? ""}` : "Saluran tersumbat"}
          </h3>
          <Lencana warna={WARNA_LAPORAN[l.status]}>{LABEL_LAPORAN[l.status]}</Lencana>
        </div>

        <p className="mt-1.5 text-xs text-slate-500">
          {l.rt} {l.rw} · {l.waktu}
          {l.penyebabLabel && <> · Penyebab: <span className="font-semibold text-slate-700">{l.penyebabLabel}</span></>}
        </p>
        {l.area && (
          <div className="mt-2">
            <ZonaLencana zona={l.zona} area={l.area} />
          </div>
        )}
        {l.alasanTolak && <p className="mt-2 text-sm font-semibold text-red-700">Alasan ditolak: {l.alasanTolak}</p>}
        {l.deskripsi && (
          <div className="mt-3 rounded-xl bg-slate-50 px-3.5 py-3">
            <p className="text-xs font-semibold text-slate-500">Cerita pelapor</p>
            <p className="mt-0.5 whitespace-pre-line break-words text-sm leading-relaxed text-slate-800">{l.deskripsi}</p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {l.jumlahKonfirmasi > 0 && (
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" /> Dikonfirmasi {l.jumlahKonfirmasi} warga
            </span>
          )}
          {l.namaPelapor && <span>Pelapor: {l.namaPelapor}</span>}
          {l.noHp && (
            <a href={`tel:${nomorTelepon(l.noHp)}`} className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
              <Phone className="h-3.5 w-3.5" /> {l.noHp}
            </a>
          )}
          {peta && (
            <a href={peta} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
              <MapPin className="h-3.5 w-3.5" /> Lihat lokasi
            </a>
          )}
        </div>

        {TINDAKAN[l.status].length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {TINDAKAN[l.status].map((t) => (
              <Tombol key={t.ke} varian={t.varian} ikon={t.ikon} memuat={proses === t.ke} disabled={proses !== null} onClick={() => ubah(t.ke)}>
                {t.label}
              </Tombol>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export default function HalamanLaporan() {
  const { beriTahu } = usePanel();
  const { data, setData, galat, memuat, muatUlang } = useData<LaporanPetugas[]>("/rt/laporan", 60_000);
  const [filter, setFilter] = useState<Filter>("menunggu");
  const [jenis, setJenis] = useState<Jenis>("semua");
  const [ditolak, setDitolak] = useState<LaporanPetugas | null>(null);

  const hitung = useMemo(() => {
    const h: Record<string, number> = { semua: data?.length ?? 0 };
    data?.forEach((l) => (h[l.status] = (h[l.status] ?? 0) + 1));
    return h;
  }, [data]);

  const tampil = (data ?? []).filter((l) => (filter === "semua" || l.status === filter) && (jenis === "semua" || l.jenis === jenis));

  const ubahStatus = async (l: LaporanPetugas, ke: StatusLaporan, alasan?: string) => {
    // Penolakan harus disertai alasan
    if (ke === "ditolak" && !alasan) {
      setDitolak(l);
      return;
    }
    try {
      const baru = await kirimJson<LaporanPetugas>(`/laporan/${l.id}/verifikasi`, "PATCH", { status: ke, ...(alasan ? { alasan } : {}) });
      setData((d) => d?.map((x) => (x.id === l.id ? baru : x)) ?? null);
      beriTahu(PESAN_SUKSES[ke]);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  return (
    <>
      <JudulHalaman
        judul="Laporan Warga"
        deskripsi="Cocokkan foto, lokasi, dan jam laporan sebelum memverifikasi. Hanya laporan terverifikasi yang tampil di peta, memicu peringatan, dan dihitung dalam analisis zona."
        aksi={
          <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>
            Perbarui
          </Tombol>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TabPil<Filter>
          label="Filter status laporan"
          nilai={filter}
          onChange={setFilter}
          pilihan={[
            { id: "menunggu", label: "Menunggu", jumlah: hitung.menunggu ?? 0 },
            { id: "terverifikasi", label: "Terverifikasi", jumlah: hitung.terverifikasi ?? 0 },
            { id: "diteruskan", label: "Diteruskan", jumlah: hitung.diteruskan ?? 0 },
            { id: "selesai", label: "Selesai", jumlah: hitung.selesai ?? 0 },
            { id: "ditolak", label: "Ditolak", jumlah: hitung.ditolak ?? 0 },
            { id: "semua", label: "Semua", jumlah: hitung.semua },
          ]}
        />
        <label className="flex items-center gap-2 text-sm text-slate-600">
          Jenis
          <select value={jenis} onChange={(e) => setJenis(e.target.value as Jenis)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
            <option value="semua">Semua</option>
            <option value="genangan">Genangan</option>
            <option value="saluran">Saluran tersumbat</option>
          </select>
        </label>
      </div>

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && tampil.length === 0 && (
        <Kosong judul={filter === "menunggu" ? "Tidak ada laporan yang menunggu" : "Tidak ada laporan"} isi="Laporan baru dari warga akan muncul di sini." />
      )}
      <div className="space-y-3">
        {tampil.map((l) => (
          <KartuLaporan key={l.id} l={l} onUbah={ubahStatus} />
        ))}
      </div>

      <Dialog terbuka={!!ditolak} onTutup={() => setDitolak(null)} judul="Mengapa laporan ini ditolak?">
        <div className="space-y-2">
          {ALASAN_TOLAK.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => {
                const l = ditolak;
                setDitolak(null);
                if (l) ubahStatus(l, "ditolak", a);
              }}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {a}
            </button>
          ))}
        </div>
      </Dialog>
    </>
  );
}
