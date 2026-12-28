"use client";

import { useEffect } from "react";
import type { AreaGenang } from "@/lib/zona";
import { KUNCI, useSimpanan } from "@/lib/simpanan";
import { PesanGalat, kelasInput } from "./FormBagian";
import PilihJalan from "./PilihJalan";
import { useAreaGenang, useWilayah } from "./useAmbil";

export type NilaiWilayah = { areaId: string; jalan: string; rwId: string; rtId: string };

export const WILAYAH_KOSONG: NilaiWilayah = { areaId: "", jalan: "", rwId: "", rtId: "" };

type Props = {
  nilai: NilaiWilayah;
  onChange: (n: NilaiWilayah) => void;
  judulJalan: string;
  bantuan?: string;
  wajib?: boolean; // RW dan RT wajib diisi
  galat?: string;
};

// Jalan, RW, dan RT dalam satu isian. Memilih jalan langsung mengisi RW-nya,
// dan jalan yang tersimpan di beranda terpilih otomatis.
export default function PilihWilayah({ nilai, onChange, judulJalan, bantuan, wajib = false, galat }: Props) {
  const { daftar: wilayah, gagal } = useWilayah();
  const { daftar: area } = useAreaGenang();
  const [jalanku] = useSimpanan<string>(KUNCI.jalanku);
  const daftarRt = wilayah.find((w) => String(w.id) === nilai.rwId)?.rt ?? [];

  const pilihJalan = (a: AreaGenang | null) => {
    if (!a) return onChange({ ...nilai, areaId: "", jalan: "" });
    const rwId = String(a.rwId);
    onChange({ areaId: String(a.id), jalan: a.nama, rwId, rtId: rwId === nilai.rwId ? nilai.rtId : "" });
  };

  // Isian awal dari jalan pilihan warga, selama ia belum mengubah apa pun
  useEffect(() => {
    const awal = area.find((a) => a.nama === jalanku);
    if (awal && !nilai.areaId && !nilai.rwId) pilihJalan(awal);
    // Hanya saat daftar jalan selesai dimuat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [area, jalanku]);

  const tanda = wajib ? <span className="text-red-600">*</span> : null;

  return (
    <div className="space-y-3">
      {area.length > 0 && (
        <div>
          <label htmlFor="area" className="block text-sm font-semibold text-slate-800">
            Jalan atau perumahan <span className="font-normal text-slate-600">(tidak wajib)</span>
          </label>
          <div className="mt-1.5">
            <PilihJalan
              id="area"
              daftar={area}
              terpilih={area.find((a) => String(a.id) === nilai.areaId) ?? null}
              onChange={pilihJalan}
              placeholder={judulJalan}
              judul={judulJalan}
              catatanKaki="Tidak ada di daftar? Lewati saja."
            />
          </div>
          {bantuan && <p className="mt-1.5 text-sm text-slate-600">{bantuan}</p>}
        </div>
      )}

      {(wajib || (!gagal && wilayah.length > 0)) && (
        <div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rw" className="block text-sm font-semibold text-slate-800">
                RW {tanda}
              </label>
              <select
                id="rw"
                value={nilai.rwId}
                onChange={(e) => onChange({ ...nilai, rwId: e.target.value, rtId: "" })}
                disabled={gagal}
                aria-describedby="galat-rt"
                className={`${kelasInput} mt-1.5 disabled:bg-slate-50`}
              >
                <option value="">{wilayah.length ? "Pilih RW" : gagal ? "Gagal memuat" : "Memuat..."}</option>
                {wilayah.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rt" className="block text-sm font-semibold text-slate-800">
                RT {tanda}
              </label>
              <select
                id="rt"
                value={nilai.rtId}
                onChange={(e) => onChange({ ...nilai, rtId: e.target.value })}
                disabled={!nilai.rwId}
                aria-describedby="galat-rt"
                className={`${kelasInput} mt-1.5 disabled:bg-slate-50`}
              >
                <option value="">Pilih RT</option>
                {daftarRt.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <PesanGalat id="galat-rt" pesan={galat ?? (gagal ? "Daftar RW dan RT tidak bisa dimuat. Periksa koneksi internetmu." : undefined)} />
        </div>
      )}
    </div>
  );
}
