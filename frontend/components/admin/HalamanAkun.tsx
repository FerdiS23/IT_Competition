"use client";

import { useState } from "react";
import { Phone, Plus, RefreshCw, Trash2, UsersRound } from "@/components/ikon";
import type { Wilayah } from "@/lib/api";
import { kirimJson, nomorTelepon, type Peran, type Petugas } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kosong, Label, Lencana, Memuat, Tombol, kelasInput } from "./ui";

const PERAN: { id: Peran; label: string; wilayah: "rt" | "rw" | "opsional" | "tidak"; warna: string }[] = [
  { id: "admin_kelurahan", label: "Admin Kelurahan", wilayah: "tidak", warna: "bg-navy-900 text-white ring-navy-900" },
  { id: "ketua_rw", label: "Ketua RW", wilayah: "rw", warna: "bg-violet-50 text-violet-700 ring-violet-200" },
  { id: "ketua_rt", label: "Ketua RT", wilayah: "rt", warna: "bg-blue-50 text-blue-700 ring-blue-200" },
  { id: "tim_evakuasi", label: "Tim Evakuasi", wilayah: "opsional", warna: "bg-orange-50 text-orange-700 ring-orange-200" },
  { id: "pengelola_posko", label: "Pengelola Posko", wilayah: "opsional", warna: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
];

function FormAkun({ onSelesai }: { onSelesai: (p: Petugas) => void }) {
  const { beriTahu } = usePanel();
  const wilayah = useData<Wilayah[]>("/wilayah");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [peran, setPeran] = useState<Peran>("ketua_rt");
  const [hp, setHp] = useState("");
  const [rwId, setRwId] = useState("");
  const [rtId, setRtId] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  const aturan = PERAN.find((p) => p.id === peran)!;
  const daftarRt = wilayah.data?.find((w) => String(w.id) === rwId)?.rt ?? [];

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !email.trim()) return setGalat("Isi nama dan email.");
    if (sandi.length < 8) return setGalat("Kata sandi awal minimal 8 karakter.");
    if (aturan.wilayah === "rt" && !rtId) return setGalat("Ketua RT wajib memilih RT.");
    if (aturan.wilayah === "rw" && !rwId) return setGalat("Ketua RW wajib memilih RW.");
    setMemuat(true);
    setGalat(null);
    try {
      const baru = await kirimJson<Petugas>("/kelurahan/users", "POST", {
        name: nama.trim(),
        email: email.trim(),
        password: sandi,
        role: peran,
        no_hp: hp.trim() || null,
        rw_id: aturan.wilayah !== "tidak" && rwId ? Number(rwId) : null,
        rt_id: aturan.wilayah === "rt" && rtId ? Number(rtId) : null,
      });
      beriTahu(`Akun ${baru.nama} dibuat. Sampaikan email dan kata sandi awal kepada yang bersangkutan.`);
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
        <Label htmlFor="ak-peran" wajib>Peran</Label>
        <select id="ak-peran" value={peran} onChange={(e) => { setPeran(e.target.value as Peran); setRtId(""); }} className={kelasInput}>
          {PERAN.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="ak-nama" wajib>Nama</Label>
        <input id="ak-nama" value={nama} onChange={(e) => setNama(e.target.value)} className={kelasInput} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="ak-email" wajib>Email</Label>
          <input id="ak-email" type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="ak-hp">Nomor HP</Label>
          <input id="ak-hp" type="tel" value={hp} onChange={(e) => setHp(e.target.value)} className={kelasInput} />
        </div>
      </div>
      <div>
        <Label htmlFor="ak-sandi" wajib>Kata sandi awal</Label>
        <input id="ak-sandi" type="text" autoComplete="new-password" value={sandi} onChange={(e) => setSandi(e.target.value)} placeholder="Minimal 8 karakter" className={kelasInput} />
      </div>
      {aturan.wilayah !== "tidak" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="ak-rw" wajib={aturan.wilayah === "rw" || aturan.wilayah === "rt"}>RW</Label>
            <select id="ak-rw" value={rwId} onChange={(e) => { setRwId(e.target.value); setRtId(""); }} className={kelasInput}>
              <option value="">{aturan.wilayah === "opsional" ? "Seluruh kelurahan" : "Pilih RW"}</option>
              {wilayah.data?.map((w) => (
                <option key={w.id} value={w.id}>{w.nama}</option>
              ))}
            </select>
          </div>
          {aturan.wilayah === "rt" && (
            <div>
              <Label htmlFor="ak-rt" wajib>RT</Label>
              <select id="ak-rt" value={rtId} onChange={(e) => setRtId(e.target.value)} disabled={!rwId} className={kelasInput}>
                <option value="">Pilih RT</option>
                {daftarRt.map((r) => (
                  <option key={r.id} value={r.id}>{r.nama}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
      {galat && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{galat}</p>}
      <Tombol type="submit" varian="utama" ikon={Plus} memuat={memuat} className="w-full py-3">
        Buat akun
      </Tombol>
    </form>
  );
}

export default function HalamanAkun() {
  const { petugas, beriTahu } = usePanel();
  const { data, setData, galat, memuat, muatUlang } = useData<Petugas[]>("/kelurahan/users");
  const [tambah, setTambah] = useState(false);

  const hapus = async (u: Petugas) => {
    if (!window.confirm(`Hapus akun ${u.nama}? Petugas ini tidak bisa masuk lagi.`)) return;
    try {
      await kirimJson(`/kelurahan/users/${u.id}`, "DELETE");
      setData((d) => d?.filter((x) => x.id !== u.id) ?? null);
      beriTahu(`Akun ${u.nama} dihapus.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  return (
    <>
      <JudulHalaman
        judul="Akun Petugas"
        deskripsi="Kelola akun Ketua RT/RW, tim evakuasi, dan pengelola posko. Setiap peran hanya melihat menu dan wilayah yang menjadi tanggung jawabnya."
        aksi={
          <>
            <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>Perbarui</Tombol>
            <Tombol varian="utama" ikon={Plus} onClick={() => setTambah(true)}>Tambah akun</Tombol>
          </>
        }
      />

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && data.length === 0 && <Kosong ikon={UsersRound} judul="Belum ada akun petugas" />}

      {data && data.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-slate-50">
                <tr className="text-xs text-slate-500">
                  <th className="px-4 py-3 font-semibold">Nama</th>
                  <th className="px-4 py-3 font-semibold">Peran</th>
                  <th className="px-4 py-3 font-semibold">Wilayah</th>
                  <th className="px-4 py-3 font-semibold">Kontak</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {data.map((u) => (
                  <tr key={u.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.nama}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Lencana warna={PERAN.find((p) => p.id === u.role)?.warna ?? "bg-slate-100 text-slate-700 ring-slate-200"}>{u.roleLabel}</Lencana>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u.rt ? `${u.rt.nama} / ${u.rw?.nama ?? ""}` : u.rw?.nama ?? "Seluruh kelurahan"}</td>
                    <td className="px-4 py-3">
                      {u.noHp ? (
                        <a href={`tel:${nomorTelepon(u.noHp)}`} className="inline-flex items-center gap-1 text-blue-600 hover:underline">
                          <Phone className="h-3.5 w-3.5" /> {u.noHp}
                        </a>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.id !== petugas.id && (
                        <button type="button" onClick={() => hapus(u)} aria-label={`Hapus akun ${u.nama}`} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog terbuka={tambah} onTutup={() => setTambah(false)} judul="Tambah akun petugas">
        {tambah && (
          <FormAkun
            onSelesai={(u) => {
              setData((d) => [...(d ?? []), u]);
              setTambah(false);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
