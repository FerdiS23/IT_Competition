"use client";

import { useState } from "react";
import { DoorClosed, DoorOpen, MapPin, MapPinOff, Minus, PackageOpen, Pencil, Plus, RefreshCw, Save, Tent, Trash2, UserRound } from "@/components/ikon";
import { kirimJson, LABEL_POSKO, WARNA_POSKO, type PoskoData, type StatusPosko } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import FormPosko from "./FormPosko";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kosong, Lencana, Memuat, Tombol, kelasInput } from "./ui";

type Barang = { namaBarang: string; status: "dibutuhkan" | "cukup" | "berlebih" };

const WARNA_BARANG = {
  dibutuhkan: "text-red-700 bg-red-50",
  cukup: "text-emerald-700 bg-emerald-50",
  berlebih: "text-blue-700 bg-blue-50",
};

const SARAN_BARANG = ["Air minum", "Beras", "Mi instan", "Selimut", "Tikar", "Popok bayi", "Susu formula", "Pembalut", "Obat-obatan", "Pakaian anak", "Senter", "Terpal"];

type AksiAdmin = { onUbah: () => void; onBukaTutup: () => Promise<void>; onHapus: () => Promise<void> };

function KartuPosko({ awal, onBerubah, admin }: { awal: PoskoData; onBerubah: (p: PoskoData) => void; admin: AksiAdmin | null }) {
  const { beriTahu } = usePanel();
  const [prosesAdmin, setProsesAdmin] = useState<"buka" | "hapus" | null>(null);
  const tutup = awal.status === "tutup";
  const [terisi, setTerisi] = useState(awal.terisi);
  const [kapasitas, setKapasitas] = useState(awal.kapasitas);
  const [status, setStatus] = useState<StatusPosko | "otomatis">("otomatis");
  const [barang, setBarang] = useState<Barang[]>(awal.daftarKebutuhan?.map(({ namaBarang, status }) => ({ namaBarang, status })) ?? []);
  const [barangBaru, setBarangBaru] = useState("");
  const [simpanIsi, setSimpanIsi] = useState(false);
  const [simpanBarang, setSimpanBarang] = useState(false);

  const persen = kapasitas > 0 ? Math.min(100, (terisi / kapasitas) * 100) : 0;
  const isiBerubah = terisi !== awal.terisi || kapasitas !== awal.kapasitas || status !== "otomatis";
  const barangAwal = JSON.stringify(awal.daftarKebutuhan?.map(({ namaBarang, status }) => ({ namaBarang, status })) ?? []);
  const barangBerubah = JSON.stringify(barang) !== barangAwal;

  const simpanKeterisian = async () => {
    setSimpanIsi(true);
    try {
      const baru = await kirimJson<PoskoData>(`/posko/${awal.id}`, "PATCH", {
        terisi,
        kapasitas,
        ...(status !== "otomatis" ? { status } : {}),
      });
      onBerubah(baru);
      setStatus("otomatis");
      beriTahu(`${baru.nama}: ${baru.terisi}/${baru.kapasitas} orang, status ${LABEL_POSKO[baru.status].toLowerCase()}.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    } finally {
      setSimpanIsi(false);
    }
  };

  const simpanKebutuhan = async () => {
    setSimpanBarang(true);
    try {
      const baru = await kirimJson<PoskoData>(`/posko/${awal.id}/kebutuhan`, "PUT", {
        items: barang.map((b) => ({ nama_barang: b.namaBarang, status: b.status })),
      });
      onBerubah(baru);
      beriTahu("Daftar kebutuhan disimpan dan tampil di halaman posko warga.");
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    } finally {
      setSimpanBarang(false);
    }
  };

  const tambahBarang = (nama: string) => {
    const bersih = nama.trim();
    if (!bersih || barang.some((b) => b.namaBarang.toLowerCase() === bersih.toLowerCase())) return;
    setBarang((b) => [...b, { namaBarang: bersih, status: "dibutuhkan" }]);
    setBarangBaru("");
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <Tent className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-slate-900">{awal.nama}</h2>
            <p className="truncate text-xs text-slate-500">{[awal.alamat ?? awal.rw, `kode ${awal.id}`].filter(Boolean).join(" · ")}</p>
          </div>
        </div>
        <Lencana warna={WARNA_POSKO[awal.status]}>{LABEL_POSKO[awal.status]}</Lencana>
      </div>

      {admin && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-5">
          <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${awal.lat != null ? "text-emerald-700" : "text-amber-800"}`}>
            {awal.lat != null ? <MapPin className="h-3.5 w-3.5" /> : <MapPinOff className="h-3.5 w-3.5" />}
            {awal.lat != null ? "Tampil di peta" : "Lokasi belum ditandai"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <UserRound className="h-3.5 w-3.5" /> {awal.pengelola ?? "Dikelola admin kelurahan"}
          </span>
          <span className="flex flex-wrap gap-2 sm:ml-auto">
            <Tombol varian="garis" ikon={Pencil} className="py-1.5" onClick={admin.onUbah}>Ubah</Tombol>
            <Tombol
              varian="garis"
              ikon={tutup ? DoorOpen : DoorClosed}
              memuat={prosesAdmin === "buka"}
              className="py-1.5"
              onClick={async () => {
                setProsesAdmin("buka");
                await admin.onBukaTutup();
                setProsesAdmin(null);
              }}
            >
              {tutup ? "Buka posko" : "Tutup posko"}
            </Tombol>
            <Tombol
              varian="bahaya"
              ikon={Trash2}
              memuat={prosesAdmin === "hapus"}
              className="py-1.5"
              onClick={async () => {
                setProsesAdmin("hapus");
                await admin.onHapus();
                setProsesAdmin(null);
              }}
            >
              Hapus
            </Tombol>
          </span>
        </div>
      )}

      <div className="grid gap-6 p-4 sm:p-5 lg:grid-cols-2">
        {/* Keterisian */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">Jumlah pengungsi</h3>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => setTerisi((t) => Math.max(0, t - 1))} aria-label="Kurangi satu" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50">
              <Minus className="h-4 w-4" />
            </button>
            <input
              type="number"
              min={0}
              value={terisi}
              onChange={(e) => setTerisi(Math.max(0, Number(e.target.value) || 0))}
              aria-label="Jumlah pengungsi"
              className="h-11 w-24 rounded-xl border border-slate-200 text-center text-xl font-extrabold outline-none focus:border-blue-500"
            />
            <button type="button" onClick={() => setTerisi((t) => t + 1)} aria-label="Tambah satu" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 hover:bg-slate-50">
              <Plus className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setTerisi((t) => t + 5)} className="h-11 rounded-xl border border-slate-200 px-3 text-sm font-semibold hover:bg-slate-50">
              +5
            </button>
            <span className="text-sm text-slate-500">/ {kapasitas}</span>
          </div>

          <div className="mt-3 h-2.5 rounded-full bg-slate-100">
            <div className={`h-2.5 rounded-full ${persen >= 100 ? "bg-red-500" : persen >= 90 ? "bg-amber-500" : "bg-emerald-500"}`} style={{ width: `${persen}%` }} />
          </div>
          <p className="mt-1 text-xs text-slate-500">{Math.round(persen)}% terisi · sisa {Math.max(0, kapasitas - terisi)} tempat</p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-slate-700">
              Kapasitas
              <input type="number" min={1} value={kapasitas} onChange={(e) => setKapasitas(Math.max(1, Number(e.target.value) || 1))} className={`${kelasInput} mt-1`} />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value as StatusPosko | "otomatis")} className={`${kelasInput} mt-1`}>
                <option value="otomatis">Otomatis dari keterisian</option>
                <option value="buka">Buka</option>
                <option value="hampir-penuh">Hampir penuh</option>
                <option value="penuh">Penuh</option>
                <option value="tutup">Tutup</option>
              </select>
            </label>
          </div>

          <Tombol varian="utama" ikon={Save} memuat={simpanIsi} disabled={!isiBerubah} onClick={simpanKeterisian} className="mt-4 w-full">
            Simpan keterisian
          </Tombol>
        </div>

        {/* Kebutuhan */}
        <div>
          <h3 className="text-sm font-bold text-slate-900">Kebutuhan logistik</h3>
          <p className="text-xs text-slate-500">Barang berstatus Dibutuhkan tampil di halaman posko warga.</p>

          {barang.length === 0 ? (
            <p className="mt-3 rounded-xl bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">Belum ada daftar kebutuhan.</p>
          ) : (
            <ul className="mt-3 space-y-1.5">
              {barang.map((b, i) => (
                <li key={b.namaBarang} className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-800">{b.namaBarang}</span>
                  <select
                    value={b.status}
                    onChange={(e) => setBarang((x) => x.map((y, j) => (j === i ? { ...y, status: e.target.value as Barang["status"] } : y)))}
                    aria-label={`Status ${b.namaBarang}`}
                    className={`rounded-lg border-0 px-2 py-1 text-xs font-semibold ${WARNA_BARANG[b.status]}`}
                  >
                    <option value="dibutuhkan">Dibutuhkan</option>
                    <option value="cukup">Cukup</option>
                    <option value="berlebih">Berlebih</option>
                  </select>
                  <button type="button" onClick={() => setBarang((x) => x.filter((_, j) => j !== i))} aria-label={`Hapus ${b.namaBarang}`} className="grid h-7 w-7 place-items-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              tambahBarang(barangBaru);
            }}
            className="mt-3 flex gap-2"
          >
            <input value={barangBaru} onChange={(e) => setBarangBaru(e.target.value)} aria-label="Nama barang baru" placeholder="Tambah barang" list={`saran-${awal.id}`} className={kelasInput} />
            <datalist id={`saran-${awal.id}`}>
              {SARAN_BARANG.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <Tombol type="submit" varian="garis" ikon={Plus} disabled={!barangBaru.trim()}>
              Tambah
            </Tombol>
          </form>

          <Tombol varian="hijau" ikon={PackageOpen} memuat={simpanBarang} disabled={!barangBerubah} onClick={simpanKebutuhan} className="mt-3 w-full">
            Simpan kebutuhan
          </Tombol>
        </div>
      </div>
    </section>
  );
}

export default function HalamanPosko() {
  const { petugas } = usePanel();
  const { data, setData, galat, memuat, muatUlang } = useData<PoskoData[]>("/posko-saya");
  // Dinaikkan setelah muat ulang agar isian kartu ikut memakai data terbaru dari server
  const [versi, setVersi] = useState(0);
  const { beriTahu } = usePanel();
  const adalahAdmin = petugas.role === "admin_kelurahan";
  // undefined = formulir tertutup, null = posko baru
  const [diubah, setDiubah] = useState<PoskoData | null | undefined>(undefined);

  const gantiData = (baru: PoskoData) => setData((d) => d?.map((x) => (x.id === baru.id ? baru : x)) ?? null);

  const bukaTutup = async (p: PoskoData) => {
    const tutup = p.status !== "tutup";
    if (tutup && p.terisi > 0 && !window.confirm(`${p.nama} masih berisi ${p.terisi} pengungsi. Tutup untuk pengungsi baru?`)) return;
    try {
      gantiData(await kirimJson<PoskoData>(`/posko/${p.id}`, "PATCH", { status: tutup ? "tutup" : "buka" }));
      beriTahu(tutup ? `${p.nama} ditutup dan tidak lagi tampil untuk warga.` : `${p.nama} dibuka kembali.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  const hapus = async (p: PoskoData) => {
    if (!window.confirm(`Hapus ${p.nama} dari daftar posko? Tindakan ini tidak bisa dibatalkan.`)) return;
    try {
      await kirimJson(`/kelurahan/posko/${p.id}`, "DELETE");
      setData((d) => d?.filter((x) => x.id !== p.id) ?? null);
      beriTahu(`${p.nama} dihapus.`);
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
    }
  };

  return (
    <>
      <JudulHalaman
        judul={petugas.role === "admin_kelurahan" ? "Kelola Posko" : "Posko Saya"}
        deskripsi={
          adalahAdmin
            ? "Tentukan tempat pengungsian, tandai lokasinya di peta, dan tunjuk pengelolanya. Perubahan langsung tampil di halaman warga dan pilihan tim evakuasi."
            : "Perbarui jumlah pengungsi dan kebutuhan logistik. Warga dan tim evakuasi melihat sisa kapasitas dari data ini. Pengungsi yang diantar tim evakuasi tercatat otomatis."
        }
        aksi={
          <>
          <Tombol
            varian="garis"
            ikon={RefreshCw}
            memuat={memuat && !!data}
            onClick={async () => {
              await muatUlang();
              setVersi((v) => v + 1);
            }}
          >
            Perbarui
          </Tombol>
            {adalahAdmin && <Tombol ikon={Plus} onClick={() => setDiubah(null)}>Tambah posko</Tombol>}
          </>
        }
      />
      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && data.length === 0 && <Kosong ikon={Tent} judul="Belum ada posko yang kamu kelola" isi={adalahAdmin ? "Pilih Tambah posko untuk menetapkan tempat pengungsian." : "Minta admin kelurahan menautkan akunmu ke posko."} />}
      <div className="space-y-4">
        {data?.map((p) => (
          <KartuPosko
            key={`${p.id}-${versi}`}
            awal={p}
            onBerubah={gantiData}
            admin={adalahAdmin ? { onUbah: () => setDiubah(p), onBukaTutup: () => bukaTutup(p), onHapus: () => hapus(p) } : null}
          />
        ))}
      </div>

      <Dialog terbuka={diubah !== undefined} onTutup={() => setDiubah(undefined)} judul={diubah ? `Ubah ${diubah.nama}` : "Tambah tempat pengungsian"}>
        {diubah !== undefined && (
          <FormPosko
            awal={diubah}
            onSelesai={(p) => {
              if (diubah) gantiData(p);
              else setData((d) => [...(d ?? []), p]);
              setVersi((v) => v + 1);
              setDiubah(undefined);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
