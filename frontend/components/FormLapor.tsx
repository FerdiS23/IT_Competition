"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck, LoaderCircle, MapPin, Megaphone, Send, Trash2, TriangleAlert, Waves } from "@/components/ikon";
import CeritaKondisi from "./CeritaKondisi";
import LokasiField from "./LokasiField";
import { ingatLaporan } from "./LaporanSaya";
import PilihWilayah, { WILAYAH_KOSONG, type NilaiWilayah } from "./PilihWilayah";
import { Bagian, PesanGalat, PilihKetinggian, UnggahFoto, kelasInput } from "./FormBagian";
import { api, ApiError, KETINGGIAN, PENYEBAB, type LaporanTerkirim } from "@/lib/api";
import { fotoTerlaluBesar, galatDariServer, nomorHpSesuai, PESAN_BELUM_LENGKAP, PESAN_FOTO_BESAR, susunKiriman, tujuKeGalat } from "@/lib/formulir";
import type { Koordinat } from "@/lib/peta";
import { usePelapor } from "@/lib/simpanan";

type Jenis = "genangan" | "saluran";
type Galat = Partial<Record<"rt" | "ketinggian" | "deskripsi" | "foto" | "hp", string>>;

// Nama isian di Laravel => nama isian di formulir ini
const ISIAN_SERVER = { rt_id: "rt", ketinggian: "ketinggian", deskripsi: "deskripsi", foto: "foto", no_hp: "hp" } as const;

const JENIS: { id: Jenis; judul: string; isi: string; ikon: typeof Waves }[] = [
  { id: "genangan", judul: "Genangan air", isi: "Air menggenang di jalan, lorong, atau rumah.", ikon: Waves },
  { id: "saluran", judul: "Saluran tersumbat", isi: "Got atau drainase tersumbat sampah, sedimen, atau tertutup.", ikon: Trash2 },
];

export default function FormLapor() {
  const [jenis, setJenis] = useState<Jenis>("genangan");
  const [wilayah, setWilayah] = useState<NilaiWilayah>(WILAYAH_KOSONG);
  const [posisi, setPosisi] = useState<Koordinat | null>(null);
  const [ketinggian, setKetinggian] = useState("");
  const [penyebab, setPenyebab] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const { nama, hp, setNama, setHp, ingat } = usePelapor();

  const [galatServer, setGalatServer] = useState<Galat>({});
  const [pesanKirim, setPesanKirim] = useState<string | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const [terkirim, setTerkirim] = useState<string | null>(null);
  const [dicoba, setDicoba] = useState(false);

  const periksa = (): Galat => {
    const g: Galat = {};
    if (!wilayah.rtId) g.rt = "Pilih RW dan RT lokasi laporan.";
    if (jenis === "genangan" && !ketinggian) g.ketinggian = "Pilih perkiraan ketinggian genangan.";
    if (deskripsi.length > 500) g.deskripsi = "Keterangan maksimal 500 karakter.";
    if (jenis === "genangan" && !foto) g.foto = "Lampirkan foto genangan supaya petugas bisa memvalidasi laporanmu.";
    if (fotoTerlaluBesar(foto)) g.foto = PESAN_FOTO_BESAR;
    if (hp.trim() && !nomorHpSesuai(hp)) g.hp = "Nomor HP belum sesuai (minimal 8 angka).";
    return g;
  };

  // Setelah tombol kirim pernah ditekan, pesan galat selalu mengikuti isian terbaru
  const galatIsian = dicoba ? periksa() : {};
  const galat: Galat = { ...galatServer, ...galatIsian };
  const pesan = Object.keys(galatIsian).length > 0 ? PESAN_BELUM_LENGKAP : pesanKirim;

  const kosongkan = () => {
    setPosisi(null);
    setKetinggian("");
    setPenyebab("");
    setDeskripsi("");
    setFoto(null);
    setGalatServer({});
    setPesanKirim(null);
    setTerkirim(null);
    setDicoba(false);
  };

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setDicoba(true);
    setPesanKirim(null);
    setGalatServer({});
    if (Object.keys(periksa()).length > 0) {
      tujuKeGalat();
      return;
    }

    const data = susunKiriman(
      {
        jenis,
        rt_id: wilayah.rtId,
        area_id: wilayah.areaId,
        ketinggian: jenis === "genangan" ? ketinggian : "",
        penyebab,
        deskripsi,
        nama_pelapor: nama,
        no_hp: hp,
        foto,
      },
      posisi,
    );

    setMengirim(true);
    try {
      const hasil = await api<LaporanTerkirim>("/laporan", { method: "POST", body: data });
      setTerkirim(hasil.pesan);
      ingatLaporan({ id: hasil.id, kunci: hasil.kunci });
      ingat();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setGalatServer(galatDariServer(err, ISIAN_SERVER) ?? {});
      setPesanKirim(err instanceof ApiError ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setMengirim(false);
    }
  };

  if (terkirim) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CircleCheck className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-lg font-bold text-slate-900">Terima kasih, laporanmu sudah terkirim</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{terkirim}</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-slate-600">
          Pantau hasil pemeriksaannya di bagian Laporanku pada halaman ini. Setelah diverifikasi, laporan tampil di peta dan warga di jalan berikutnya ikut
          diperingatkan.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={kosongkan}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-800"
          >
            <Megaphone className="h-4 w-4" /> Buat laporan lain
          </button>
          <Link
            href="/peta"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <MapPin className="h-4 w-4" /> Lihat peta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <Bagian nomor={1} judul="Apa yang ingin dilaporkan?">
        <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Jenis laporan">
          {JENIS.map((j) => {
            const dipilih = jenis === j.id;
            const Ikon = j.ikon;
            return (
              <button
                key={j.id}
                type="button"
                role="radio"
                aria-checked={dipilih}
                onClick={() => {
                  setJenis(j.id);
                  if (j.id === "saluran" && !penyebab) setPenyebab("saluran_tersumbat");
                }}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  dipilih ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Ikon className={`h-10 w-10 shrink-0 ${dipilih ? "text-blue-700" : "text-slate-600"}`} />
                <span>
                  <span className="block text-sm font-bold text-slate-900">{j.judul}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-slate-600">{j.isi}</span>
                </span>
              </button>
            );
          })}
        </div>
      </Bagian>

      <Bagian nomor={2} judul="Di mana lokasinya?">
        <PilihWilayah
          nilai={wilayah}
          onChange={setWilayah}
          wajib
          galat={galat.rt}
          judulJalan="Pilih jalan yang dilaporkan"
          bantuan="Nama jalan dipakai untuk memperingatkan warga di jalan berikutnya."
        />

        <div className="mt-3">
          <LokasiField posisi={posisi} onChange={setPosisi} jalan={wilayah.jalan} />
        </div>
      </Bagian>

      <Bagian nomor={3} judul={jenis === "genangan" ? "Seperti apa genangannya?" : "Seperti apa kondisi salurannya?"}>
        {jenis === "genangan" && (
          <>
            <p className="mb-2 text-sm font-semibold text-slate-800">
              Ketinggian genangan <span className="text-red-600">*</span>
            </p>
            <PilihKetinggian pilihan={KETINGGIAN} nilai={ketinggian} onChange={setKetinggian} idGalat="galat-ketinggian" />
            <PesanGalat id="galat-ketinggian" pesan={galat.ketinggian} />
          </>
        )}

        <label htmlFor="penyebab" className="mt-2 block text-sm font-semibold text-slate-800">
          Dugaan penyebab <span className="font-normal text-slate-500">(tidak wajib)</span>
        </label>
        <select id="penyebab" value={penyebab} onChange={(e) => setPenyebab(e.target.value)} className={`${kelasInput} mt-1.5`}>
          <option value="">Tidak tahu</option>
          {PENYEBAB.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-sm text-slate-600">Data penyebab dipakai kelurahan untuk merencanakan kerja bakti dan perbaikan saluran.</p>

        <label htmlFor="foto" className="mt-4 block text-sm font-semibold text-slate-800">
          Foto{" "}
          {jenis === "genangan" ? <span className="text-red-600">*</span> : <span className="font-normal text-slate-500">(sangat membantu verifikasi)</span>}
        </label>
        <UnggahFoto foto={foto} onChange={setFoto} idGalat="galat-foto" />
        <PesanGalat id="galat-foto" pesan={galat.foto} />
        <p className="mt-1 text-sm text-slate-600">
          Ambil foto kondisi saat ini, dan usahakan ada patokan yang terlihat, misalnya pagar atau tiang. Jangan mendekati arus demi foto.
        </p>
      </Bagian>

      <Bagian nomor={4} judul="Ceritakan kondisinya (tidak wajib)">
        <CeritaKondisi jenis={jenis} nilai={deskripsi} onChange={setDeskripsi} galat={galat.deskripsi} />
      </Bagian>

      <Bagian nomor={5} judul="Data pelapor (tidak wajib)">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nama" className="block text-sm font-semibold text-slate-800">
              Nama
            </label>
            <input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" className={`${kelasInput} mt-1.5`} />
          </div>
          <div>
            <label htmlFor="hp" className="block text-sm font-semibold text-slate-800">
              Nomor HP
            </label>
            <input
              id="hp"
              type="tel"
              inputMode="tel"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              aria-describedby="galat-hp"
              className={`${kelasInput} mt-1.5`}
            />
            <PesanGalat id="galat-hp" pesan={galat.hp} />
          </div>
        </div>
        <p className="text-sm text-slate-600">Boleh dikosongkan. Jika diisi, Ketua RT bisa menghubungimu bila perlu keterangan tambahan.</p>
      </Bagian>

      {pesan && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {pesan}
        </div>
      )}

      <button
        type="submit"
        disabled={mengirim}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-6 py-4 text-lg font-bold text-white transition hover:bg-navy-800 disabled:opacity-70"
      >
        {mengirim ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        {mengirim ? "Mengirim laporan..." : "Kirim Laporan"}
      </button>
    </form>
  );
}
