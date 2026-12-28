"use client";

import { useState } from "react";
import { Ban, Boat, CircleCheck, Clock, HeartHandshake, MapPin, Phone, Users, Waves, WhatsApp } from "@/components/ikon";
import { nomorTelepon, nomorWa, tautanPeta, type TugasJemput } from "@/lib/admin";
import ZonaLencana from "./ZonaLencana";
import { Lencana, Tombol } from "./ui";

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

// Satu permintaan jemput beserta prioritas dan tindakannya
export default function KartuTugas({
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
            <WhatsApp className="h-3.5 w-3.5" /> WhatsApp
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
            ikon={Boat}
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
