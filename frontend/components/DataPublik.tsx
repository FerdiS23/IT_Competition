"use client";

// Data halaman warga: diambil dari API Laravel dan diperbarui tiap 60 detik.
// Data terakhir disimpan di HP dan dipakai lagi saat internet mati. Data contoh dari
// lib/data.ts hanya tampil jika HP ini belum pernah tersambung ke server.
// Pengunjung selalu diberi tahu lewat <CatatanSumber />.

import { createContext, useContext, useEffect, useState } from "react";
import { Info, PhoneCall } from "@/components/ikon";
import { api } from "@/lib/api";
import * as contoh from "@/lib/data";
import type { Genangan, Posko, RingkasanData, ZonaRW } from "@/lib/data";
import { tengahLorong } from "@/lib/kodam";
import { baca, KUNCI, tulis } from "@/lib/simpanan";
import type { StatusBanjir } from "@/lib/status";
import type { AreaGenang } from "@/lib/zona";

type Data = {
  sumber: "memuat" | "server" | "tersimpan" | "contoh";
  STATUS_UTAMA: StatusBanjir;
  DIPERBARUI: string;
  disimpan?: number; // waktu data terakhir diterima dari server
  RINGKASAN: RingkasanData;
  SISA_KAPASITAS: number;
  PERINGATAN: { status: StatusBanjir; judul: string; pesan: string } | null;
  ZONA_RW: ZonaRW[];
  POSKO: Posko[];
  GENANGAN: Genangan[];
  AREA: AreaGenang[];
};

const DATA_CONTOH: Data = {
  sumber: "memuat",
  STATUS_UTAMA: contoh.STATUS_UTAMA,
  DIPERBARUI: contoh.DIPERBARUI,
  RINGKASAN: contoh.RINGKASAN,
  SISA_KAPASITAS: contoh.SISA_KAPASITAS,
  PERINGATAN: contoh.PERINGATAN,
  ZONA_RW: contoh.ZONA_RW,
  POSKO: contoh.POSKO,
  GENANGAN: contoh.GENANGAN,
  AREA: contoh.AREA,
};

const Konteks = createContext<Data>(DATA_CONTOH);
export const useDataPublik = () => useContext(Konteks);

type RingkasanApi = {
  statusUtama: StatusBanjir;
  diperbarui: string | null;
  genanganAktif: number;
  rwTerdampak: number;
  poskoBuka: number;
  sisaKapasitas: number;
  dievakuasi: number;
  permintaanJemputAktif: number;
  peringatan: { status: StatusBanjir; judul: string; pesan: string } | null;
};
type PoskoApi = Omit<Posko, "status" | "rw"> & { rw: string | null; status: Posko["status"] | "tutup" };
type LaporanApi = {
  id: number;
  jumlahKonfirmasi: number;
  jenis: string;
  rw: string | null;
  area: string | null;
  ketinggianLabel: string | null;
  jam: string | null;
  lat: number | null;
  lng: number | null;
};

async function ambilSemua(): Promise<Data> {
  const [r, zona, posko, laporan, area] = await Promise.all([
    api<RingkasanApi>("/ringkasan"),
    api<ZonaRW[]>("/zona-rw"),
    api<PoskoApi[]>("/posko"),
    api<LaporanApi[]>("/laporan"),
    api<AreaGenang[]>("/area-genang"),
  ]);

  return {
    sumber: "server",
    STATUS_UTAMA: r.statusUtama,
    DIPERBARUI: r.diperbarui ?? "-",
    RINGKASAN: {
      genanganAktif: r.genanganAktif,
      rwTerdampak: r.rwTerdampak,
      poskoBuka: r.poskoBuka,
      dievakuasi: r.dievakuasi,
      permintaanJemputAktif: r.permintaanJemputAktif,
    },
    SISA_KAPASITAS: r.sisaKapasitas,
    PERINGATAN: r.peringatan,
    ZONA_RW: zona,
    POSKO: posko.filter((p) => p.status !== "tutup").map((p) => ({ ...p, rw: p.rw ?? "RW belum diisi", status: p.status as Posko["status"] })),
    GENANGAN: laporan
      .filter((l) => l.jenis === "genangan")
      .map((l) => ({
        id: l.id,
        konfirmasi: l.jumlahKonfirmasi,
        area: l.area,
        rw: l.rw ?? "-",
        ketinggian: l.ketinggianLabel ?? "-",
        jam: l.jam,
        posisi: l.lat != null && l.lng != null ? [l.lat, l.lng] : tengahLorong(l.area),
      })),
    AREA: area,
  };
}

export function DataPublikProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>(DATA_CONTOH);

  useEffect(() => {
    let aktif = true;
    const muat = () =>
      ambilSemua()
        .then((d) => {
          if (!aktif) return;
          setData(d);
          tulis(KUNCI.data, { ...d, disimpan: Date.now() });
        })
        .catch(() => {
          if (!aktif) return;
          const terakhir = baca<Data>(KUNCI.data);
          setData(terakhir ? { ...terakhir, sumber: "tersimpan" } : { ...DATA_CONTOH, sumber: "contoh" });
        });
    muat();
    const id = setInterval(muat, 60_000);
    window.addEventListener("online", muat);
    return () => {
      aktif = false;
      clearInterval(id);
      window.removeEventListener("online", muat);
    };
  }, []);

  return (
    <Konteks.Provider value={data}>
      <div data-memuat={data.sumber === "memuat"}>{children}</div>
    </Konteks.Provider>
  );
}

const tanggalJam = (waktu: number) => new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(waktu);

export function CatatanSumber() {
  const { sumber, disimpan } = useDataPublik();
  if (sumber !== "contoh" && sumber !== "tersimpan") return null;
  return (
    <div
      className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
      role="status"
    >
      <p className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        {sumber === "tersimpan"
          ? `Tidak ada sambungan. Ini data terakhir${disimpan ? `, ${tanggalJam(disimpan)}` : ""}. Kondisi sekarang bisa sudah berubah.`
          : "Server belum tersambung. Angka di halaman ini adalah data contoh, bukan kondisi sebenarnya."}
      </p>
      <a href="tel:112" className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-white px-4 font-bold text-slate-900 ring-1 ring-amber-300">
        <PhoneCall className="h-5 w-5" /> Telepon 112
      </a>
    </div>
  );
}
