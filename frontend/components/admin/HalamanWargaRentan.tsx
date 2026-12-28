"use client";

import { useMemo, useState } from "react";
import { CircleCheck, HeartHandshake, LifeBuoy, Phone, Plus, RefreshCw, Tent, Trash2, Users } from "@/components/ikon";
import { KETINGGIAN, KONDISI, type Wilayah } from "@/lib/api";
import { kirimJson, nomorTelepon, WARNA_CEK, type StatusCek, type WargaRentan } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import ZonaLencana from "./ZonaLencana";
import { LABEL_ZONA, type AreaGenang } from "@/lib/zona";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kosong, Label, Lencana, Memuat, TabPil, Tombol, kelasInput } from "./ui";

type Filter = StatusCek | "semua";

function FormTambah({ onSelesai }: { onSelesai: (w: WargaRentan) => void }) {
  const { petugas, beriTahu } = usePanel();
  const wilayah = useData<Wilayah[]>(petugas.role === "ketua_rt" ? null : "/wilayah");
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [rtId, setRtId] = useState("");
  const [areaId, setAreaId] = useState("");
  const area = useData<AreaGenang[]>("/area-genang");
  const [kategori, setKategori] = useState<string[]>([]);
  const [jumlah, setJumlah] = useState(1);
  const [hp, setHp] = useState("");
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  // Ketua RW hanya bisa memilih RT di RW-nya
  const pilihanRt = (wilayah.data ?? [])
    .filter((w) => petugas.role !== "ketua_rw" || w.id === petugas.rw?.id)
    .flatMap((w) => w.rt.map((r) => ({ id: r.id, nama: `${r.nama} / ${w.nama}` })));

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !alamat.trim()) return setGalat("Isi nama kepala keluarga dan alamat.");
    if (kategori.length === 0) return setGalat("Pilih minimal satu kategori rentan.");
    if (petugas.role !== "ketua_rt" && !rtId) return setGalat("Pilih RT.");
    setMemuat(true);
    setGalat(null);
    try {
      const baru = await kirimJson<WargaRentan>("/warga-rentan", "POST", {
        nama_kk: nama.trim(),
        alamat: alamat.trim(),
        rt_id: rtId ? Number(rtId) : null,
        area_id: areaId ? Number(areaId) : null,
        kategori,
        jumlah_orang: jumlah,
        no_hp: hp.trim() || null,
        catatan: catatan.trim() || null,
      });
      beriTahu(`${baru.namaKk} ditambahkan ke daftar warga rentan.`);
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
        <Label htmlFor="wr-nama" wajib>Nama kepala keluarga</Label>
        <input id="wr-nama" value={nama} onChange={(e) => setNama(e.target.value)} className={kelasInput} />
      </div>
      <div>
        <Label htmlFor="wr-alamat" wajib>Alamat / patokan</Label>
        <input id="wr-alamat" value={alamat} onChange={(e) => setAlamat(e.target.value)} className={kelasInput} />
      </div>
      {petugas.role !== "ketua_rt" && (
        <div>
          <Label htmlFor="wr-rt" wajib>RT</Label>
          <select id="wr-rt" value={rtId} onChange={(e) => setRtId(e.target.value)} className={kelasInput}>
            <option value="">Pilih RT</option>
            {pilihanRt.map((r) => (
              <option key={r.id} value={r.id}>{r.nama}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <Label htmlFor="wr-area">Jalan / area</Label>
        <select id="wr-area" value={areaId} onChange={(e) => setAreaId(e.target.value)} className={kelasInput}>
          <option value="">Tidak ada di daftar</option>
          {area.data?.map((a) => (
            <option key={a.id} value={a.id}>{a.nama} · Zona {a.zona} ({LABEL_ZONA[a.zona].toLowerCase()})</option>
          ))}
        </select>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-semibold text-slate-800">Kategori rentan <span className="text-red-600">*</span></p>
        <div className="flex flex-wrap gap-2">
          {KONDISI.map((k) => {
            const pilih = kategori.includes(k.id);
            return (
              <button
                key={k.id}
                type="button"
                aria-pressed={pilih}
                onClick={() => setKategori((x) => (pilih ? x.filter((i) => i !== k.id) : [...x, k.id]))}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${pilih ? "border-rose-500 bg-rose-500 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}
              >
                {k.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="wr-jumlah" wajib>Jumlah orang</Label>
          <input id="wr-jumlah" type="number" min={1} max={50} value={jumlah} onChange={(e) => setJumlah(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className={kelasInput} />
        </div>
        <div>
          <Label htmlFor="wr-hp">Nomor HP</Label>
          <input id="wr-hp" type="tel" value={hp} onChange={(e) => setHp(e.target.value)} className={kelasInput} />
        </div>
      </div>
      <div>
        <Label htmlFor="wr-catatan">Catatan</Label>
        <input id="wr-catatan" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: memakai kursi roda, kamar di lantai 1" className={kelasInput} />
      </div>
      {galat && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{galat}</p>}
      <Tombol type="submit" varian="utama" ikon={Plus} memuat={memuat} className="w-full py-3">
        Simpan
      </Tombol>
    </form>
  );
}

function KartuWarga({
  w,
  onCek,
  onHapus,
}: {
  w: WargaRentan;
  onCek: (w: WargaRentan, status: StatusCek, ketinggian?: string) => Promise<void>;
  onHapus: (w: WargaRentan) => Promise<void>;
}) {
  const [proses, setProses] = useState<string | null>(null);
  const [pilihJemput, setPilihJemput] = useState(false);
  const [ketinggian, setKetinggian] = useState("lutut");

  const cek = async (status: StatusCek, tinggi?: string) => {
    setProses(status);
    await onCek(w, status, tinggi);
    setProses(null);
    setPilihJemput(false);
  };

  return (
    <article className={`rounded-2xl border bg-white p-4 ${w.statusCek === "butuh_jemput" ? "border-red-200" : "border-slate-200"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900">{w.namaKk}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {w.alamat} · {w.rt} {w.rw}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Lencana warna={WARNA_CEK[w.statusCek]}>{w.statusCekLabel}</Lencana>
          <button
            type="button"
            disabled={!!proses}
            onClick={async () => {
              if (!window.confirm(`Hapus ${w.namaKk} dari daftar warga rentan?`)) return;
              setProses("hapus");
              await onHapus(w);
              setProses(null);
            }}
            aria-label={`Hapus ${w.namaKk}`}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <ZonaLencana zona={w.zona} />
        {w.kategoriLabel.map((k) => (
          <span key={k} className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">{k}</span>
        ))}
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
          <Users className="h-3 w-3" /> {w.jumlahOrang} orang
        </span>
      </div>

      {w.catatan && <p className="mt-2 text-xs text-slate-600">{w.catatan}</p>}

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
        {w.noHp && (
          <a href={`tel:${nomorTelepon(w.noHp)}`} className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline">
            <Phone className="h-3.5 w-3.5" /> {w.noHp}
          </a>
        )}
        {w.dicekPada && <span>Dicek {w.dicekPada}{w.dicekOleh ? ` oleh ${w.dicekOleh}` : ""}</span>}
      </div>

      {pilihJemput ? (
        <div className="mt-4 rounded-xl border border-red-100 bg-red-50/60 p-3">
          <label htmlFor={`tinggi-${w.id}`} className="text-xs font-semibold text-slate-800">Ketinggian air di rumah warga</label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <select id={`tinggi-${w.id}`} value={ketinggian} onChange={(e) => setKetinggian(e.target.value)} className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
              {KETINGGIAN.map((k) => (
                <option key={k.id} value={k.id}>{k.label}</option>
              ))}
            </select>
            <Tombol varian="oranye" ikon={LifeBuoy} memuat={proses === "butuh_jemput"} onClick={() => cek("butuh_jemput", ketinggian)}>
              Kirim ke tim evakuasi
            </Tombol>
            <Tombol varian="garis" onClick={() => setPilihJemput(false)}>Batal</Tombol>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Hasil cek:</span>
          <Tombol varian="garis" ikon={CircleCheck} memuat={proses === "aman"} disabled={!!proses} onClick={() => cek("aman")} className="py-1.5">
            Aman
          </Tombol>
          <Tombol varian="garis" ikon={Tent} memuat={proses === "sudah_mengungsi"} disabled={!!proses} onClick={() => cek("sudah_mengungsi")} className="py-1.5">
            Sudah mengungsi
          </Tombol>
          <Tombol varian="oranye" ikon={LifeBuoy} disabled={!!proses || w.statusCek === "butuh_jemput"} onClick={() => setPilihJemput(true)} className="py-1.5">
            Butuh jemput
          </Tombol>
        </div>
      )}
    </article>
  );
}

export default function HalamanWargaRentan() {
  const { beriTahu } = usePanel();
  const { data, setData, galat, memuat, muatUlang } = useData<WargaRentan[]>("/warga-rentan");
  const [filter, setFilter] = useState<Filter>("semua");
  const [tambah, setTambah] = useState(false);

  const hitung = useMemo(() => {
    const h: Record<string, number> = {};
    data?.forEach((w) => (h[w.statusCek] = (h[w.statusCek] ?? 0) + 1));
    return h;
  }, [data]);

  const tampil = (data ?? []).filter((w) => filter === "semua" || w.statusCek === filter);

  const cek = async (w: WargaRentan, status: StatusCek, ketinggian?: string) => {
    try {
      const hasil = await kirimJson<{ warga: WargaRentan; permintaanJemput: { kode: string } | null }>(`/warga-rentan/${w.id}/cek`, "PATCH", {
        status,
        ketinggian_air: ketinggian ?? null,
      });
      setData((d) => d?.map((x) => (x.id === w.id ? hasil.warga : x)) ?? null);
      beriTahu(
        hasil.permintaanJemput
          ? `Permintaan jemput ${hasil.permintaanJemput.kode} dibuat dan dikirim ke tim evakuasi.`
          : `Status ${w.namaKk} diperbarui: ${hasil.warga.statusCekLabel}.`
      );
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  const hapus = async (w: WargaRentan) => {
    try {
      await kirimJson(`/warga-rentan/${w.id}`, "DELETE");
      setData((d) => d?.filter((x) => x.id !== w.id) ?? null);
      beriTahu(`${w.namaKk} dihapus dari daftar.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  return (
    <>
      <JudulHalaman
        judul="Warga Rentan"
        deskripsi="Data lansia, bayi, ibu hamil, penyandang disabilitas, dan warga sakit. Warga di Zona 1 (kena air duluan) dicek sejak Waspada. Pilihan Butuh jemput otomatis membuat permintaan evakuasi."
        aksi={
          <>
            <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>Perbarui</Tombol>
            <Tombol varian="utama" ikon={Plus} onClick={() => setTambah(true)}>Tambah warga</Tombol>
          </>
        }
      />

      <div className="mb-4">
        <TabPil<Filter>
          label="Filter status cek"
          nilai={filter}
          onChange={setFilter}
          pilihan={[
            { id: "semua", label: "Semua", jumlah: data?.length ?? 0 },
            { id: "butuh_jemput", label: "Butuh jemput", jumlah: hitung.butuh_jemput ?? 0 },
            { id: "belum", label: "Belum dicek", jumlah: hitung.belum ?? 0 },
            { id: "aman", label: "Aman", jumlah: hitung.aman ?? 0 },
            { id: "sudah_mengungsi", label: "Sudah mengungsi", jumlah: hitung.sudah_mengungsi ?? 0 },
          ]}
        />
      </div>

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && tampil.length === 0 && <Kosong ikon={HeartHandshake} judul="Belum ada data di kategori ini" isi="Tambahkan warga rentan agar bisa didahulukan saat evakuasi." />}

      <div className="grid gap-3 lg:grid-cols-2">
        {tampil.map((w) => (
          <KartuWarga key={w.id} w={w} onCek={cek} onHapus={hapus} />
        ))}
      </div>

      <Dialog terbuka={tambah} onTutup={() => setTambah(false)} judul="Tambah warga rentan">
        {tambah && (
          <FormTambah
            onSelesai={(w) => {
              setData((d) => [w, ...(d ?? [])]);
              setTambah(false);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
