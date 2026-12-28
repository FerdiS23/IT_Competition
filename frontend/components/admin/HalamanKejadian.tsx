"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Plus, RefreshCw } from "@/components/ikon";
import { PENYEBAB, type Wilayah } from "@/lib/api";
import { kirimJson, type Kejadian } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kartu, Kosong, Label, Memuat, Tombol, kelasInput } from "./ui";

function formatTanggal(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function FormKejadian({ onSelesai }: { onSelesai: (k: Kejadian) => void }) {
  const { beriTahu } = usePanel();
  const wilayah = useData<Wilayah[]>("/wilayah");
  const [rwId, setRwId] = useState("");
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10));
  const [tinggi, setTinggi] = useState("");
  const [rumah, setRumah] = useState("");
  const [pengungsi, setPengungsi] = useState("");
  const [evakuasi, setEvakuasi] = useState("");
  const [penyebab, setPenyebab] = useState<string[]>([]);
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  const angka = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".")));

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rwId || !tanggal) return setGalat("Pilih RW dan tanggal kejadian.");
    setMemuat(true);
    setGalat(null);
    try {
      const baru = await kirimJson<Kejadian>("/kelurahan/kejadian-banjir", "POST", {
        rw_id: Number(rwId),
        tanggal,
        ketinggian_maks: angka(tinggi),
        rumah_terdampak: angka(rumah),
        jumlah_pengungsi: angka(pengungsi),
        jumlah_evakuasi: angka(evakuasi),
        penyebab,
        catatan: catatan.trim() || null,
      });
      beriTahu("Kejadian banjir dicatat.");
      onSelesai(baru);
    } catch (err) {
      setGalat(pesanGalat(err));
    } finally {
      setMemuat(false);
    }
  };

  return (
    <form onSubmit={simpan} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="kj-rw" wajib>RW</Label>
          <select id="kj-rw" value={rwId} onChange={(e) => setRwId(e.target.value)} className={kelasInput}>
            <option value="">Pilih RW</option>
            {wilayah.data?.map((w) => (
              <option key={w.id} value={w.id}>{w.nama}</option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="kj-tanggal" wajib>Tanggal</Label>
          <input id="kj-tanggal" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} className={kelasInput} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="kj-tinggi">Ketinggian maks (m)</Label>
          <input id="kj-tinggi" inputMode="decimal" value={tinggi} onChange={(e) => setTinggi(e.target.value)} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="kj-rumah">Rumah terdampak</Label>
          <input id="kj-rumah" type="number" min={0} value={rumah} onChange={(e) => setRumah(e.target.value)} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="kj-pengungsi">Jumlah pengungsi</Label>
          <input id="kj-pengungsi" type="number" min={0} value={pengungsi} onChange={(e) => setPengungsi(e.target.value)} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="kj-evakuasi">Dievakuasi tim</Label>
          <input id="kj-evakuasi" type="number" min={0} value={evakuasi} onChange={(e) => setEvakuasi(e.target.value)} className={kelasInput} />
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-800">Penyebab</p>
        <div className="flex flex-wrap gap-2">
          {PENYEBAB.map((p) => {
            const pilih = penyebab.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={pilih}
                onClick={() => setPenyebab((x) => (pilih ? x.filter((i) => i !== p.id) : [...x, p.id]))}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${pilih ? "border-amber-500 bg-amber-500 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <Label htmlFor="kj-catatan">Catatan</Label>
        <textarea id="kj-catatan" rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} className={kelasInput} />
      </div>
      {galat && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{galat}</p>}
      <Tombol type="submit" varian="utama" ikon={Plus} memuat={memuat} className="w-full py-3">
        Simpan kejadian
      </Tombol>
    </form>
  );
}

export default function HalamanKejadian() {
  const { data, setData, galat, memuat, muatUlang } = useData<Kejadian[]>("/kelurahan/kejadian-banjir");
  const [tambah, setTambah] = useState(false);

  // Hitung penyebab paling sering: dasar program pencegahan (kerja bakti, pengerukan, larangan buang sampah)
  const penyebab = useMemo(() => {
    const h = new Map<string, number>();
    data?.forEach((k) => k.penyebabLabel.forEach((p) => h.set(p, (h.get(p) ?? 0) + 1)));
    return [...h.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);
  const maks = penyebab[0]?.[1] ?? 1;

  const total = useMemo(
    () => ({
      rumah: data?.reduce((s, k) => s + (k.rumahTerdampak ?? 0), 0) ?? 0,
      pengungsi: data?.reduce((s, k) => s + (k.jumlahPengungsi ?? 0), 0) ?? 0,
      evakuasi: data?.reduce((s, k) => s + (k.jumlahEvakuasi ?? 0), 0) ?? 0,
    }),
    [data]
  );

  return (
    <>
      <JudulHalaman
        judul="Rekap Kejadian Banjir"
        deskripsi="Catatan setiap kejadian banjir per RW. Penyebab yang paling sering muncul menjadi dasar program pencegahan kelurahan."
        aksi={
          <>
            <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>Perbarui</Tombol>
            <Tombol varian="utama" ikon={Plus} onClick={() => setTambah(true)}>Catat kejadian</Tombol>
          </>
        }
      />

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && data.length === 0 && <Kosong ikon={ClipboardList} judul="Belum ada kejadian tercatat" />}

      {data && data.length > 0 && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Kartu>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Tanggal</th>
                    <th className="py-2 pr-3 font-semibold">RW</th>
                    <th className="py-2 pr-3 text-right font-semibold">Tinggi maks</th>
                    <th className="py-2 pr-3 text-right font-semibold">Rumah</th>
                    <th className="py-2 pr-3 text-right font-semibold">Pengungsi</th>
                    <th className="py-2 pr-3 text-right font-semibold">Dievakuasi</th>
                    <th className="py-2 font-semibold">Penyebab</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((k) => (
                    <tr key={k.id} className="border-b border-slate-50 align-top last:border-0">
                      <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-slate-900">{formatTanggal(k.tanggal)}</td>
                      <td className="py-2.5 pr-3">{k.rw}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{k.ketinggianMaks != null ? `${k.ketinggianMaks} m` : "-"}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{k.rumahTerdampak ?? "-"}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{k.jumlahPengungsi ?? "-"}</td>
                      <td className="py-2.5 pr-3 text-right tabular-nums">{k.jumlahEvakuasi ?? "-"}</td>
                      <td className="py-2.5">
                        <div className="flex flex-wrap gap-1">
                          {k.penyebabLabel.length ? k.penyebabLabel.map((p) => (
                            <span key={p} className="rounded-md bg-amber-50 px-1.5 py-0.5 text-xs font-semibold text-amber-800">{p}</span>
                          )) : <span className="text-slate-500">-</span>}
                        </div>
                        {k.catatan && <p className="mt-1 text-xs text-slate-500">{k.catatan}</p>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Kartu>

          <div className="space-y-5">
            <Kartu>
              <h2 className="text-base font-bold text-slate-900">Total {data.length} kejadian</h2>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  ["Rumah", total.rumah],
                  ["Pengungsi", total.pengungsi],
                  ["Dievakuasi", total.evakuasi],
                ].map(([l, n]) => (
                  <div key={l} className="rounded-xl bg-slate-50 p-2.5">
                    <dd className="text-lg font-extrabold text-slate-900">{n}</dd>
                    <dt className="text-xs font-semibold text-slate-500">{l}</dt>
                  </div>
                ))}
              </dl>
            </Kartu>
            <Kartu>
              <h2 className="text-base font-bold text-slate-900">Penyebab paling sering</h2>
              <p className="mt-0.5 text-xs text-slate-500">Jumlah kejadian yang menyebut penyebab ini.</p>
              <ul className="mt-4 space-y-3">
                {penyebab.map(([nama, n]) => (
                  <li key={nama}>
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-slate-800">{nama}</span>
                      <span className="tabular-nums text-slate-500">{n}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-amber-500" style={{ width: `${(n / maks) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Kartu>
          </div>
        </div>
      )}

      <Dialog terbuka={tambah} onTutup={() => setTambah(false)} judul="Catat kejadian banjir">
        {tambah && (
          <FormKejadian
            onSelesai={(k) => {
              setData((d) => [k, ...(d ?? [])].sort((a, b) => b.tanggal.localeCompare(a.tanggal)));
              setTambah(false);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
