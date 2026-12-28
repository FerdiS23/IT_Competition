"use client";

// Data halaman warga: diambil dari API Laravel dan diperbarui tiap 60 detik.
// Jika server belum tersambung, dipakai data contoh dari lib/data.ts dan
// pengunjung diberi tahu lewat <CatatanSumber />.

import { createContext, useContext, useEffect, useState } from "react";
import { Info } from "@/components/ikon";
import { api } from "@/lib/api";
import * as contoh from "@/lib/data";
import type { Genangan, Posko, RingkasanData, ZonaRW } from "@/lib/data";
import { tengahLorong } from "@/lib/kodam";
import type { StatusBanjir } from "@/lib/status";
import type { AreaGenang } from "@/lib/zona";

type Data = {
  sumber: "memuat" | "server" | "contoh";
  STATUS_UTAMA: StatusBanjir;
  DIPERBARUI: string;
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
type PoskoApi = Omit<Posko, "jarak" | "status" | "rw"> & { rw: string | null; status: Posko["status"] | "tutup" };
type LaporanApi = { id: number; jumlahKonfirmasi: number; jenis: string; rw: string | null; area: string | null; ketinggianLabel: string | null; jam: string | null; lat: number | null; lng: number | null };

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
    POSKO: posko.filter((p) => p.status !== "tutup").map((p) => ({ ...p, rw: p.rw ?? "RW belum diisi", status: p.status as Posko["status"], jarak: contoh.jarakDariKodam(p.lat, p.lng) })),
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
        .then((d) => aktif && setData(d))
        // Data server terakhir tetap dipakai jika satu pembaruan gagal
        .catch(() => aktif && setData((d) => (d.sumber === "server" ? d : { ...d, sumber: "contoh" })));
    muat();
    const id = setInterval(muat, 60_000);
    return () => {
      aktif = false;
      clearInterval(id);
    };
  }, []);

  return (
    <Konteks.Provider value={data}>
      <div data-memuat={data.sumber === "memuat"}>{children}</div>
    </Konteks.Provider>
  );
}

export function CatatanSumber() {
  const { sumber } = useDataPublik();
  if (sumber !== "contoh") return null;
  return (
    <p className="mb-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
      <Info className="mt-0.5 h-4 w-4 shrink-0" />
      Server belum tersambung. Angka di halaman ini adalah data contoh, bukan kondisi sebenarnya.
    </p>
  );
}
