"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Droplets, Lightbulb, Plus, Trash2 } from "@/components/ikon";
import type { Wilayah } from "@/lib/api";
import { kirimJson, type AnalisisGenang } from "@/lib/admin";
import { LABEL_ZONA, MULAI_ZONA, SKOR_ZONA, WARNA_ZONA, type AreaGenang } from "@/lib/zona";
import { usePanel } from "./AdminShell";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kartu, Kosong, Label, Memuat, Tombol, kelasInput } from "./ui";

function FormArea({ onSelesai }: { onSelesai: (a: AreaGenang) => void }) {
  const { beriTahu } = usePanel();
  const wilayah = useData<Wilayah[]>("/wilayah");
  const [nama, setNama] = useState("");
  const [rwId, setRwId] = useState("");
  const [zona, setZona] = useState("2");
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !rwId) return setGalat("Isi nama area dan pilih RW.");
    setMemuat(true);
    setGalat(null);
    try {
      const baru = await kirimJson<AreaGenang>("/kelurahan/area-genang", "POST", { nama: nama.trim(), rw_id: Number(rwId), zona: Number(zona) });
      beriTahu(`${baru.nama} ditambahkan ke Zona ${baru.zona}.`);
      onSelesai(baru);
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setMemuat(false);
    }
  };

  return (
    <form onSubmit={simpan} noValidate className="space-y-4">
      <div>
        <Label htmlFor="ar-nama" wajib>Nama jalan / area</Label>
        <input id="ar-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Jl. Kotipa XI" className={kelasInput} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="ar-rw" wajib>RW</Label>
          <select id="ar-rw" value={rwId} onChange={(e) => setRwId(e.target.value)} className={kelasInput}>
            <option value="">Pilih RW</option>
            {wilayah.data?.map((w) => <option key={w.id} value={w.id}>{w.nama}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="ar-zona" wajib>Zona</Label>
          <select id="ar-zona" value={zona} onChange={(e) => setZona(e.target.value)} className={kelasInput}>
            {[1, 2, 3].map((z) => <option key={z} value={z}>Zona {z} · {LABEL_ZONA[z]}</option>)}
          </select>
        </div>
      </div>
      {galat && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{galat}</p>}
      <Tombol type="submit" ikon={Plus} memuat={memuat} className="w-full py-3">Simpan area</Tombol>
    </form>
  );
}

const KUNCI_ABAIKAN = "siagagenang_usulan_diabaikan";

// Usulan zona dari pola laporan warga. Keputusan tetap di tangan admin.
function UsulanZona({ analisis, onTerapkan }: { analisis: AnalisisGenang; onTerapkan: (areaId: number, zona: number) => Promise<void> }) {
  const [abaikan, setAbaikan] = useState<string[]>([]);

  useEffect(() => {
    try {
      setAbaikan(JSON.parse(localStorage.getItem(KUNCI_ABAIKAN) ?? "[]"));
    } catch {
      /* abaikan */
    }
  }, []);

  const total = analisis.totalKejadian;
  const kunci = (d: AnalisisGenang["data"][number]) => `${d.areaId}:${d.usulan}:${total}`;
  const tambahAbaikan = (k: string) => {
    const baru = [...abaikan, k];
    setAbaikan(baru);
    try {
      localStorage.setItem(KUNCI_ABAIKAN, JSON.stringify(baru));
    } catch {
      /* abaikan */
    }
  };

  return (
    <Kartu className="mb-5">
      <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
        <Lightbulb className="h-5 w-5 text-amber-500" /> Usulan dari laporan warga
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-slate-600">
        Dihitung dari waktu laporan pertama di {total} kejadian banjir, hanya laporan terverifikasi. Jumlah laporan tidak menentukan, karena jalan yang ramai melapor belum tentu kena duluan.
      </p>

      {total < analisis.minimalKejadian ? (
        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
          Usulan muncul setelah minimal {analisis.minimalKejadian} kejadian banjir tercatat. Saat ini baru {total}.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-3 font-semibold">Jalan</th>
                <th className="py-2 pr-3 font-semibold">Kena duluan</th>
                <th className="py-2 pr-3 text-right font-semibold">Ikut tergenang</th>
                <th className="py-2 pr-3 text-right font-semibold">Laporan</th>
                <th className="py-2 pr-3 font-semibold">Zona</th>
                <th className="py-2 font-semibold">Tindakan</th>
              </tr>
            </thead>
            <tbody>
              {analisis.data.map((d) => {
                const beda = d.usulan !== null && d.usulan !== d.zonaSekarang && !abaikan.includes(kunci(d));
                return (
                  <tr key={d.areaId} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-3 font-semibold text-slate-900">{d.nama}</td>
                    <td className="py-3 pr-3">
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-24 rounded-full bg-slate-100">
                          <span className="block h-2 rounded-full bg-blue-700" style={{ width: `${(d.kejadianDuluan / total) * 100}%` }} />
                        </span>
                        <span className="tabular-nums">{d.kejadianDuluan} dari {total}</span>
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-right tabular-nums">{d.kejadianMuncul}</td>
                    <td className="py-3 pr-3 text-right tabular-nums">{d.jumlahLaporan}</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-1.5 font-semibold">
                        {d.zonaSekarang}
                        {beda && <><ArrowRight className="h-3.5 w-3.5 text-slate-500" /><span className="text-blue-700">{d.usulan}</span></>}
                      </span>
                    </td>
                    <td className="py-3">
                      {beda ? (
                        <span className="flex gap-2">
                          <Tombol varian="hijau" ikon={Check} className="py-1.5" onClick={() => onTerapkan(d.areaId, d.usulan!)}>Terapkan</Tombol>
                          <Tombol varian="garis" className="py-1.5" onClick={() => tambahAbaikan(kunci(d))}>Abaikan</Tombol>
                        </span>
                      ) : (
                        <span className="text-slate-500">{d.usulan === null ? "Belum ada data" : d.usulan === d.zonaSekarang ? "Sudah sesuai" : "Diabaikan"}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Kartu>
  );
}

export default function HalamanZona() {
  const { beriTahu } = usePanel();
  const { data, setData, galat, memuat, muatUlang } = useData<AreaGenang[]>("/area-genang");
  const analisis = useData<AnalisisGenang>("/kelurahan/analisis-genang");
  const [tambah, setTambah] = useState(false);

  const ubahZona = async (a: AreaGenang, zona: number) => {
    try {
      const baru = await kirimJson<AreaGenang>(`/kelurahan/area-genang/${a.id}`, "PATCH", { zona });
      setData((d) => d?.map((x) => (x.id === a.id ? baru : x)) ?? null);
      analisis.muatUlang();
      beriTahu(`${baru.nama} dipindah ke Zona ${baru.zona}. Skor permintaan jemput yang aktif ikut diperbarui.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  const hapus = async (a: AreaGenang) => {
    if (!window.confirm(`Hapus ${a.nama} dari Zona Genang?`)) return;
    try {
      await kirimJson(`/kelurahan/area-genang/${a.id}`, "DELETE");
      setData((d) => d?.filter((x) => x.id !== a.id) ?? null);
      beriTahu(`${a.nama} dihapus.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  return (
    <>
      <JudulHalaman
        judul="Zona Genang"
        deskripsi="Urutan area yang kena air, dari pengalaman warga dan RT/RW. Zona menentukan siapa yang dicek lebih dulu dan menambah skor prioritas jemput."
        aksi={<Tombol ikon={Plus} onClick={() => setTambah(true)}>Tambah area</Tombol>}
      />
      {analisis.data && data && (
        <UsulanZona
          analisis={analisis.data}
          onTerapkan={async (id, zona) => {
            const a = data.find((x) => x.id === id);
            if (a) await ubahZona(a, zona);
          }}
        />
      )}

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && data.length === 0 && <Kosong ikon={Droplets} judul="Belum ada area" isi="Tambahkan jalan atau lorong yang sering terendam." />}

      {data && data.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-3">
          {[1, 2, 3].map((z) => (
            <Kartu key={z}>
              <span className={`inline-block rounded-md px-2 py-1 text-xs font-bold ${WARNA_ZONA[z]}`}>Zona {z} · {LABEL_ZONA[z]}</span>
              <p className="mt-2 text-xs text-slate-500">{MULAI_ZONA[z]} · skor +{SKOR_ZONA[z]}</p>
              <ul className="mt-3 divide-y divide-slate-100">
                {data.filter((a) => a.zona === z).map((a) => (
                  <li key={a.id} className="flex items-center gap-2 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-slate-900">{a.nama}</span>
                      <span className="block text-xs text-slate-500">{a.rw}{a.catatan ? ` · ${a.catatan}` : ""}</span>
                    </span>
                    <select value={a.zona} onChange={(e) => ubahZona(a, Number(e.target.value))} aria-label={`Zona ${a.nama}`} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold">
                      {[1, 2, 3].map((n) => <option key={n} value={n}>Zona {n}</option>)}
                    </select>
                    <button type="button" onClick={() => hapus(a)} aria-label={`Hapus ${a.nama}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
                {!data.some((a) => a.zona === z) && <li className="py-3 text-sm text-slate-500">Belum ada area</li>}
              </ul>
            </Kartu>
          ))}
        </div>
      )}

      <Dialog terbuka={tambah} onTutup={() => setTambah(false)} judul="Tambah area">
        {tambah && <FormArea onSelesai={(a) => { setData((d) => [...(d ?? []), a]); setTambah(false); }} />}
      </Dialog>
    </>
  );
}
