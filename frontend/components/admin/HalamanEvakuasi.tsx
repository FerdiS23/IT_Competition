"use client";

import { useState } from "react";
import { LifeBuoy, RefreshCw } from "@/components/ikon";
import { kirimJson, type TugasJemput } from "@/lib/admin";
import { usePanel } from "./AdminShell";
import { FormBatal, FormSelesai } from "./FormEvakuasi";
import KartuTugas from "./KartuTugas";
import { pesanGalat, useData } from "./useData";
import { Dialog, GagalMuat, JudulHalaman, Kartu, Kosong, Lencana, Memuat, Tombol } from "./ui";

type DataTugas = { aktif: TugasJemput[]; selesai: TugasJemput[] };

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
