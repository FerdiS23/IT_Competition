"use client";

import { useState } from "react";
import { Ban, CircleCheck, Clock, HeartHandshake, LifeBuoy, MapPin, MessageCircle, Phone, RefreshCw, Tent, Truck, Users, Waves } from "lucide-react";
import { kirimJson, nomorTelepon, nomorWa, tautanPeta, type PoskoData, type TugasJemput } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import ZonaLencana from "./ZonaLencana";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kartu, Kosong, Label, Lencana, Memuat, Tombol, kelasInput } from "./ui";

type DataTugas = { aktif: TugasJemput[]; selesai: TugasJemput[] };

function tingkat(skor: number) {
  if (skor >= 15) return { label: "Prioritas tinggi", warna: "bg-red-600 text-white", garis: "border-l-red-600" };
  if (skor >= 8) return { label: "Prioritas sedang", warna: "bg-orange-500 text-white", garis: "border-l-orange-500" };
  return { label: "Prioritas biasa", warna: "bg-slate-600 text-white", garis: "border-l-slate-400" };
}

function lamaMenunggu(menit: number) {
  if (menit < 60) return `${menit} menit`;
  const jam = Math.floor(menit / 60);
  return `${jam} jam ${menit % 60} menit`;
}

function KartuTugas({
  t,
  onBerangkat,
  onSelesai,
  onBatal,
}: {
  t: TugasJemput;
  onBerangkat: (t: TugasJemput) => Promise<void>;
  onSelesai: (t: TugasJemput) => void;
  onBatal: (t: TugasJemput) => void;
}) {
  const [memuat, setMemuat] = useState(false);
  const p = tingkat(t.skor);
  const peta = tautanPeta(t.lat, t.lng);

  return (
    <article className={`rounded-2xl border border-l-4 border-slate-200 bg-white p-4 sm:p-5 ${p.garis}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${p.warna}`}>
          {p.label} · skor {t.skor}
        </span>
        <span className="text-sm font-semibold tabular-nums text-slate-500">{t.kode}</span>
        <Lencana warna={t.status === "menuju_lokasi" ? "bg-blue-50 text-blue-700 ring-blue-200" : "bg-amber-50 text-amber-800 ring-amber-200"}>{t.statusLabel}</Lencana>
        {t.sumber === "cek_rentan" && (
          <Lencana warna="bg-rose-50 text-rose-700 ring-rose-200">
            <HeartHandshake className="h-3 w-3" /> Dari pengecekan RT
          </Lencana>
        )}
        <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
          <Clock className="h-3.5 w-3.5" /> Menunggu {lamaMenunggu(t.menungguMenit)}
        </span>
      </div>

      <h3 className="mt-3 text-base font-bold text-slate-900">{t.alamatPatokan}</h3>
      <p className="text-xs text-slate-500">
        {[t.rt, t.rw].filter(Boolean).join(" ") || "RT belum diisi"} · masuk {t.dibuat}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <ZonaLencana zona={t.zona} area={t.area} />
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">
          <Users className="h-3.5 w-3.5" /> {t.jumlahOrang} orang
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">
          <Waves className="h-3.5 w-3.5" /> Air {t.ketinggianLabel.toLowerCase()}
        </span>
        {t.kondisiLabel.map((k) => (
          <span key={k} className="rounded-md bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700">{k}</span>
        ))}
      </div>

      <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm">
        <p className="text-slate-700">
          <span className="font-semibold">{t.namaPelapor}</span>
          {t.untukOrangLain && <span className="text-xs text-slate-500"> (melaporkan untuk orang lain)</span>}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          <a href={`tel:${nomorTelepon(t.noHp)}`} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100">
            <Phone className="h-3.5 w-3.5" /> {t.noHp}
          </a>
          <a href={`https://wa.me/${nomorWa(t.noHp)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-slate-200 hover:bg-emerald-50">
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
          {peta && (
            <a href={peta} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 ring-1 ring-slate-200 hover:bg-blue-50">
              <MapPin className="h-3.5 w-3.5" /> Buka rute
            </a>
          )}
          {t.foto && (
            <a href={t.foto} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100">
              Lihat foto
            </a>
          )}
        </div>
        {t.tim && <p className="mt-2 text-xs text-slate-500">Ditangani: {t.tim}</p>}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {t.status === "diterima" && (
          <Tombol
            varian="oranye"
            ikon={Truck}
            memuat={memuat}
            onClick={async () => {
              setMemuat(true);
              await onBerangkat(t);
              setMemuat(false);
            }}
            className="flex-1 sm:flex-none"
          >
            Berangkat ke lokasi
          </Tombol>
        )}
        {t.status === "menuju_lokasi" && (
          <Tombol varian="hijau" ikon={CircleCheck} onClick={() => onSelesai(t)} className="flex-1 sm:flex-none">
            Berhasil dievakuasi
          </Tombol>
        )}
        <Tombol varian="bahaya" ikon={Ban} onClick={() => onBatal(t)}>
          Batalkan
        </Tombol>
      </div>
    </article>
  );
}

function FormSelesai({ t, onKirim }: { t: TugasJemput; onKirim: (poskoId: number | null, catatan: string) => Promise<void> }) {
  const posko = useData<PoskoData[]>("/posko");
  const [pilih, setPilih] = useState<number | null>(null);
  const [catatan, setCatatan] = useState("");
  const [memuat, setMemuat] = useState(false);

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        {t.jumlahOrang} orang dari <span className="font-semibold">{t.alamatPatokan}</span> dibawa ke posko mana? Jumlah pengungsi di posko akan bertambah otomatis.
      </p>
      {posko.memuat && !posko.data && <p className="text-sm text-slate-500">Memuat daftar posko...</p>}
      <div className="space-y-2" role="radiogroup" aria-label="Posko tujuan">
        {posko.data?.map((k) => {
          const sisa = k.kapasitas - k.terisi;
          const tutup = k.status === "tutup";
          const cukup = sisa >= t.jumlahOrang;
          return (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={pilih === k.dbId}
              disabled={tutup}
              onClick={() => setPilih(k.dbId)}
              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition disabled:opacity-50 ${
                pilih === k.dbId ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500" : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <Tent className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-slate-900">{k.nama}</span>
                  <span className="block truncate text-xs text-slate-500">{k.alamat ?? k.rw}</span>
                </span>
              </span>
              <span className={`shrink-0 text-xs font-bold ${tutup ? "text-slate-500" : cukup ? "text-emerald-700" : "text-red-600"}`}>
                {tutup ? "Tutup" : `Sisa ${Math.max(0, sisa)}`}
              </span>
            </button>
          );
        })}
      </div>
      <div>
        <Label htmlFor="catatan-selesai">Catatan (tidak wajib)</Label>
        <input id="catatan-selesai" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: lansia dibantu tandu, semua selamat" className={kelasInput} />
      </div>
      <Tombol
        varian="hijau"
        ikon={CircleCheck}
        memuat={memuat}
        disabled={pilih === null}
        className="w-full py-3"
        onClick={async () => {
          setMemuat(true);
          await onKirim(pilih, catatan);
          setMemuat(false);
        }}
      >
        Konfirmasi evakuasi selesai
      </Tombol>
    </div>
  );
}

function FormBatal({ onKirim }: { onKirim: (catatan: string) => Promise<void> }) {
  const [alasan, setAlasan] = useState("");
  const [memuat, setMemuat] = useState(false);
  const PILIHAN = ["Warga sudah mengungsi sendiri", "Permintaan ganda", "Tidak bisa dihubungi dan lokasi kosong", "Laporan tidak benar"];

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-600">Pilih atau tulis alasan pembatalan. Alasan ini tampil di halaman lacak warga.</p>
      <div className="flex flex-wrap gap-2">
        {PILIHAN.map((p) => (
          <button key={p} type="button" onClick={() => setAlasan(p)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${alasan === p ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
            {p}
          </button>
        ))}
      </div>
      <input value={alasan} onChange={(e) => setAlasan(e.target.value)} aria-label="Alasan pembatalan" placeholder="Alasan pembatalan" className={kelasInput} />
      <Tombol
        varian="bahaya"
        ikon={Ban}
        memuat={memuat}
        disabled={!alasan.trim()}
        className="w-full py-3"
        onClick={async () => {
          setMemuat(true);
          await onKirim(alasan.trim());
          setMemuat(false);
        }}
      >
        Batalkan permintaan
      </Tombol>
    </div>
  );
}

export default function HalamanEvakuasi() {
  const { beriTahu } = usePanel();
  const { data, galat, memuat, muatUlang } = useData<DataTugas>("/evakuasi/tugas", 20_000);
  const [selesai, setSelesai] = useState<TugasJemput | null>(null);
  const [batal, setBatal] = useState<TugasJemput | null>(null);

  const ubah = async (t: TugasJemput, body: Record<string, unknown>, pesan: string) => {
    try {
      await kirimJson(`/jemput/${t.id}/status`, "PATCH", body);
      beriTahu(pesan);
      await muatUlang();
      return true;
    } catch (err) {
      beriTahu(pesanGalat(err), "galat");
      return false;
    }
  };

  const aktif = data?.aktif ?? [];
  const menunggu = aktif.filter((t) => t.status === "diterima").length;
  const jalan = aktif.filter((t) => t.status === "menuju_lokasi").length;

  return (
    <>
      <JudulHalaman
        judul="Tugas Evakuasi"
        deskripsi="Permintaan jemput diurutkan dari skor prioritas tertinggi: area yang kena air duluan, kondisi rentan, ketinggian air, jumlah orang, dan lama menunggu. Daftar diperbarui otomatis tiap 20 detik."
        aksi={
          <Tombol varian="garis" ikon={RefreshCw} memuat={memuat && !!data} onClick={muatUlang}>
            Perbarui
          </Tombol>
        }
      />

      {data && (
        <dl className="mb-5 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
          {[
            ["Belum dijemput", menunggu],
            ["Sedang dijemput", jalan],
            ["Baru selesai", data.selesai.filter((s) => s.status === "berhasil_dievakuasi").length],
          ].map(([label, nilai]) => (
            <div key={label} className="flex flex-col-reverse bg-white p-4">
              <dt className="mt-1 text-sm text-slate-600">{label}</dt>
              <dd className="text-3xl font-extrabold tabular-nums leading-none text-slate-900">{nilai}</dd>
            </div>
          ))}
        </dl>
      )}

      {!data && memuat && <Memuat />}
      {galat && !data && <GagalMuat pesan={galat} coba={muatUlang} />}
      {data && aktif.length === 0 && <Kosong ikon={LifeBuoy} judul="Tidak ada permintaan jemput aktif" isi="Permintaan baru dari warga atau dari pengecekan RT akan muncul di sini dan dikirim sebagai notifikasi." />}

      <div className="space-y-3">
        {aktif.map((t) => (
          <KartuTugas
            key={t.id}
            t={t}
            onBerangkat={async (x) => {
              await ubah(x, { status: "menuju_lokasi" }, `Status ${x.kode}: tim menuju lokasi. Warga bisa melihatnya di halaman lacak.`);
            }}
            onSelesai={setSelesai}
            onBatal={setBatal}
          />
        ))}
      </div>

      {data && data.selesai.length > 0 && (
        <Kartu className="mt-6">
          <h2 className="text-base font-bold text-slate-900">Riwayat terbaru</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Kode</th>
                  <th className="py-2 pr-3 font-semibold">Alamat</th>
                  <th className="py-2 pr-3 text-right font-semibold">Orang</th>
                  <th className="py-2 pr-3 font-semibold">Hasil</th>
                  <th className="py-2 font-semibold">Posko</th>
                </tr>
              </thead>
              <tbody>
                {data.selesai.map((s) => (
                  <tr key={s.id} className="border-b border-slate-50 last:border-0">
                    <td className="whitespace-nowrap py-2 pr-3 text-sm font-semibold tabular-nums">{s.kode}</td>
                    <td className="max-w-[260px] truncate py-2 pr-3">{s.alamatPatokan}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{s.jumlahOrang}</td>
                    <td className="py-2 pr-3">
                      <Lencana warna={s.status === "berhasil_dievakuasi" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-slate-100 text-slate-600 ring-slate-200"}>{s.statusLabel}</Lencana>
                    </td>
                    <td className="py-2 text-slate-600">{s.posko ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Kartu>
      )}

      <Dialog terbuka={!!selesai} onTutup={() => setSelesai(null)} judul={`Evakuasi selesai · ${selesai?.kode ?? ""}`}>
        {selesai && (
          <FormSelesai
            t={selesai}
            onKirim={async (poskoId, catatan) => {
              const ok = await ubah(selesai, { status: "berhasil_dievakuasi", posko_id: poskoId, catatan: catatan || null }, `${selesai.jumlahOrang} warga (${selesai.kode}) berhasil dievakuasi.`);
              if (ok) setSelesai(null);
            }}
          />
        )}
      </Dialog>

      <Dialog terbuka={!!batal} onTutup={() => setBatal(null)} judul={`Batalkan · ${batal?.kode ?? ""}`}>
        {batal && (
          <FormBatal
            onKirim={async (catatan) => {
              const ok = await ubah(batal, { status: "dibatalkan", catatan }, `Permintaan ${batal.kode} dibatalkan.`);
              if (ok) setBatal(null);
            }}
          />
        )}
      </Dialog>
    </>
  );
}
