"use client";

import { useState } from "react";
import { Save } from "@/components/ikon";
import LokasiField from "@/components/LokasiField";
import type { Wilayah } from "@/lib/api";
import { kirimJson, type Petugas, type PoskoData } from "@/lib/admin";
import type { Koordinat } from "@/lib/peta";
import { usePanel } from "./AdminShell";
import { pesanGalat, useData } from "./useData";
import { Label, Tombol, kelasInput } from "./ui";

// Admin menambah atau mengubah tempat pengungsian. `awal` kosong berarti posko baru.
export default function FormPosko({ awal, onSelesai }: { awal: PoskoData | null; onSelesai: (p: PoskoData) => void }) {
  const { beriTahu } = usePanel();
  const wilayah = useData<Wilayah[]>("/wilayah");
  const petugas = useData<Petugas[]>("/kelurahan/users");
  const [nama, setNama] = useState(awal?.nama ?? "");
  const [alamat, setAlamat] = useState(awal?.alamat ?? "");
  const [rwId, setRwId] = useState(awal?.rwId ? String(awal.rwId) : "");
  const [kapasitas, setKapasitas] = useState(awal ? String(awal.kapasitas) : "");
  const [pengelolaId, setPengelolaId] = useState(awal?.pengelolaId ? String(awal.pengelolaId) : "");
  const [posisi, setPosisi] = useState<Koordinat | null>(awal?.lat != null && awal?.lng != null ? [awal.lat, awal.lng] : null);
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    const muat = Number(kapasitas);
    if (!nama.trim()) return setGalat("Isi nama tempat pengungsian.");
    if (!Number.isInteger(muat) || muat < 1) return setGalat("Isi kapasitas dengan angka, minimal 1 orang.");
    setMemuat(true);
    setGalat(null);
    try {
      const hasil = await kirimJson<PoskoData>(awal ? `/posko/${awal.id}` : "/kelurahan/posko", awal ? "PATCH" : "POST", {
        nama: nama.trim(),
        alamat: alamat.trim() || null,
        rw_id: rwId ? Number(rwId) : null,
        kapasitas: muat,
        pengelola_id: pengelolaId ? Number(pengelolaId) : null,
        lat: posisi?.[0] ?? null,
        lng: posisi?.[1] ?? null,
        // Posko yang sedang ditutup tetap tertutup
        ...(awal?.status === "tutup" ? { status: "tutup" } : {}),
      });
      beriTahu(awal ? `${hasil.nama} diperbarui.` : `${hasil.nama} ditetapkan sebagai posko dan tampil di halaman warga.`);
      onSelesai(hasil);
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setMemuat(false);
    }
  };

  return (
    <form onSubmit={simpan} noValidate className="space-y-4">
      <div>
        <Label htmlFor="pk-nama" wajib>Nama tempat</Label>
        <input id="pk-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Masjid Ar Rahman" className={kelasInput} />
      </div>
      <div>
        <Label htmlFor="pk-alamat">Alamat atau patokan</Label>
        <input id="pk-alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} className={kelasInput} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="pk-kapasitas" wajib>Kapasitas (orang)</Label>
          <input id="pk-kapasitas" inputMode="numeric" value={kapasitas} onChange={(e) => setKapasitas(e.target.value.replace(/\D/g, ""))} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="pk-rw">RW</Label>
          <select id="pk-rw" value={rwId} onChange={(e) => setRwId(e.target.value)} className={kelasInput}>
            <option value="">Belum diisi</option>
            {wilayah.data?.map((w) => <option key={w.id} value={w.id}>{w.nama}</option>)}
          </select>
        </div>
      </div>
      <div>
        <Label htmlFor="pk-pengelola">Pengelola</Label>
        <select id="pk-pengelola" value={pengelolaId} onChange={(e) => setPengelolaId(e.target.value)} className={kelasInput}>
          <option value="">Dikelola admin kelurahan</option>
          {petugas.data?.filter((u) => u.role === "pengelola_posko").map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}
        </select>
        <p className="mt-1.5 text-xs text-slate-500">Akun pengelola dibuat di menu Akun Petugas.</p>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-800">Lokasi di peta</p>
        <LokasiField posisi={posisi} onChange={setPosisi} catatanKosong="Belum ditandai. Tanpa lokasi, posko tetap ada di daftar tetapi tidak muncul di peta." />
      </div>
      {galat && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700" role="alert">{galat}</p>}
      <Tombol type="submit" ikon={Save} memuat={memuat} className="w-full py-3">{awal ? "Simpan perubahan" : "Tetapkan sebagai posko"}</Tombol>
    </form>
  );
}
