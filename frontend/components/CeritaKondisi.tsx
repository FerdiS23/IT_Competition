"use client";

import Link from "next/link";
import { Check, LifeBuoy, Plus } from "@/components/ikon";
import { PesanGalat, kelasInput } from "./FormBagian";

const MAKS = 500;

const PILIHAN = {
  genangan: ["Air masih naik", "Arusnya deras", "Air sudah masuk rumah", "Motor tidak bisa lewat", "Listrik padam"],
  saluran: ["Penuh sampah", "Tertutup endapan tanah", "Air meluap ke jalan", "Penutup saluran rusak", "Sudah lama tersumbat"],
};

const CONTOH = {
  genangan: "Contoh: air mulai masuk sekitar jam 2 siang dari arah sungai, sudah masuk ke 3 rumah di ujung lorong.",
  saluran: "Contoh: got depan masjid penuh sampah plastik sejak minggu lalu, air tidak mengalir kalau hujan.",
};

const pecah = (teks: string) => teks.split(/(?<=\.)\s+/).filter(Boolean);

// Warga menceritakan kondisi dengan kata-katanya sendiri, dibantu kalimat cepat yang tinggal ditekan
export default function CeritaKondisi({
  jenis,
  nilai,
  onChange,
  galat,
}: {
  jenis: "genangan" | "saluran";
  nilai: string;
  onChange: (v: string) => void;
  galat?: string;
}) {
  const bagian = pecah(nilai);

  const alih = (kalimat: string) => {
    const lengkap = `${kalimat}.`;
    if (bagian.includes(lengkap)) {
      onChange(bagian.filter((b) => b !== lengkap).join(" "));
      return;
    }
    const isi = nilai.trim();
    const baru = `${isi}${isi && !/[.!?]$/.test(isi) ? "." : ""}${isi ? " " : ""}${lengkap}`;
    if (baru.length <= MAKS) onChange(baru);
  };

  return (
    <>
      <label htmlFor="deskripsi" className="block text-sm text-slate-600">
        Tulis dengan bahasamu sendiri: sejak kapan, dari mana airnya, dan siapa yang terdampak. Cerita ini membantu Ketua RT memahami fotomu.
      </label>
      <textarea
        id="deskripsi"
        rows={5}
        maxLength={MAKS}
        value={nilai}
        onChange={(e) => onChange(e.target.value)}
        placeholder={CONTOH[jenis]}
        aria-describedby="galat-deskripsi"
        className={`${kelasInput} mt-3 leading-relaxed placeholder:text-slate-500`}
      />
      <div className="flex justify-between gap-3">
        <PesanGalat id="galat-deskripsi" pesan={galat} />
        <span className="mt-1.5 shrink-0 text-sm text-slate-600">
          {nilai.length}/{MAKS}
        </span>
      </div>

      <p className="mt-1 text-sm font-semibold text-slate-800">Tidak sempat mengetik? Tekan yang sesuai</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {PILIHAN[jenis].map((k) => {
          const aktif = bagian.includes(`${k}.`);
          const Ikon = aktif ? Check : Plus;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={aktif}
              onClick={() => alih(k)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition ${
                aktif ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Ikon className="h-4 w-4" /> {k}
            </button>
          );
        })}
      </div>

      {jenis === "genangan" && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3 text-sm text-red-900">
          <LifeBuoy className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Ada yang terjebak? Jangan tunggu laporan ini diperiksa,{" "}
            <Link href="/jemput" className="font-bold underline">
              minta jemput sekarang
            </Link>
            .
          </span>
        </p>
      )}
    </>
  );
}
