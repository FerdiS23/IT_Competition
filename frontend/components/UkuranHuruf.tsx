"use client";

import { useEffect } from "react";
import { KUNCI, useSimpanan } from "@/lib/simpanan";

const PILIHAN = [
  { nilai: 100, label: "Biasa", kelas: "text-sm" },
  { nilai: 115, label: "Besar", kelas: "text-base" },
  { nilai: 125, label: "Sangat besar", kelas: "text-lg" },
];

// Menerapkan ukuran huruf yang tersimpan ke seluruh halaman
export function TerapkanUkuranHuruf() {
  const [ukuran] = useSimpanan<number>(KUNCI.huruf);
  useEffect(() => {
    document.documentElement.style.fontSize = ukuran && ukuran !== 100 ? `${ukuran}%` : "";
    return () => {
      document.documentElement.style.fontSize = "";
    };
  }, [ukuran]);
  return null;
}

// Pilihan ukuran huruf untuk lansia dan warga dengan penglihatan terbatas
export default function UkuranHuruf({ gelap = false }: { gelap?: boolean }) {
  const [ukuran, setUkuran] = useSimpanan<number>(KUNCI.huruf);
  const kini = ukuran ?? 100;

  return (
    <div role="radiogroup" aria-label="Ukuran huruf" className={`flex items-center gap-1.5 text-sm ${gelap ? "text-slate-200" : "text-slate-700"}`}>
      <span className="flex-1 font-medium">Ukuran huruf</span>
      {PILIHAN.map((p) => {
        const aktif = kini === p.nilai;
        return (
          <button
            key={p.nilai}
            type="button"
            role="radio"
            aria-checked={aktif}
            aria-label={p.label}
            onClick={() => setUkuran(p.nilai)}
            className={`grid h-11 w-11 place-items-center rounded-lg font-bold transition-colors ${p.kelas} ${
              aktif
                ? gelap
                  ? "bg-white text-navy-950"
                  : "bg-navy-900 text-white"
                : gelap
                  ? "border border-white/25 hover:bg-white/10"
                  : "border border-slate-300 hover:bg-slate-50"
            }`}
          >
            A
          </button>
        );
      })}
    </div>
  );
}
