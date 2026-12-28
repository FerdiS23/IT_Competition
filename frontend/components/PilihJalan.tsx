"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, MapPin, Search, X } from "@/components/ikon";
import { LABEL_ZONA, WARNA_ZONA, type AreaGenang } from "@/lib/zona";

type Props = {
  id: string;
  daftar: AreaGenang[];
  terpilih: AreaGenang | null;
  onChange: (a: AreaGenang | null) => void;
  placeholder?: string;
  judul?: string;
  catatanKaki?: string;
  tergenang?: Set<string>;
};

// Pemilih jalan: tombol dengan placeholder yang membuka daftar jalan.
// Di HP daftar muncul dari bawah layar, di laptop muncul tepat di bawah tombol.
export default function PilihJalan({
  id,
  daftar,
  terpilih,
  onChange,
  placeholder = "Pilih jalan atau perumahanmu",
  judul = "Pilih jalan atau perumahanmu",
  catatanKaki,
  tergenang,
}: Props) {
  const [buka, setBuka] = useState(false);
  const [cari, setCari] = useState("");
  const wadah = useRef<HTMLDivElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const idDaftar = useId();

  const kata = cari.trim().toLowerCase();
  const hasil = [...daftar].sort((a, b) => a.nama.localeCompare(b.nama, "id")).filter((a) => `${a.nama} ${a.rw ?? ""}`.toLowerCase().includes(kata));

  const tutup = () => {
    setBuka(false);
    setCari("");
    tombol.current?.focus();
  };

  const pilih = (a: AreaGenang | null) => {
    onChange(a);
    tutup();
  };

  useEffect(() => {
    if (!buka) return;
    // Fokus ke jalan yang sedang dipilih, atau jalan pertama
    const opsi = panel.current?.querySelectorAll<HTMLElement>("[role=option]");
    const awal = [...(opsi ?? [])].find((o) => o.getAttribute("aria-selected") === "true") ?? opsi?.[0];
    awal?.focus();

    const diLuar = (e: PointerEvent) => {
      if (!wadah.current?.contains(e.target as Node)) {
        setBuka(false);
        setCari("");
      }
    };
    document.addEventListener("pointerdown", diLuar);
    return () => document.removeEventListener("pointerdown", diLuar);
  }, [buka]);

  const tekan = (e: React.KeyboardEvent) => {
    if (!buka) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setBuka(true);
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      tutup();
      return;
    }
    if (e.key === "Tab") {
      const isi = [...(panel.current?.querySelectorAll<HTMLElement>("button, input") ?? [])];
      const ujung = e.shiftKey ? isi[0] : isi[isi.length - 1];
      if (document.activeElement === ujung) setBuka(false);
      return;
    }
    // Enter di kolom pencarian memilih hasil pertama, bukan mengirim formulir
    if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") {
      e.preventDefault();
      if (hasil[0]) pilih(hasil[0]);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const opsi = [...(panel.current?.querySelectorAll<HTMLElement>("[role=option]") ?? [])];
    if (opsi.length === 0) return;
    const kini = opsi.indexOf(document.activeElement as HTMLElement);
    const langkah = e.key === "ArrowDown" ? 1 : -1;
    opsi[(Math.max(kini, langkah === 1 ? -1 : 0) + langkah + opsi.length) % opsi.length].focus();
  };

  return (
    <div ref={wadah} className="relative" onKeyDown={tekan}>
      <button
        ref={tombol}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={buka}
        disabled={daftar.length === 0}
        onClick={() => (buka ? tutup() : setBuka(true))}
        className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl border bg-white px-3 py-2 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-blue-200 disabled:bg-slate-50 ${
          buka ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-300 hover:border-blue-500"
        }`}
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${terpilih ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"}`}>
          <MapPin className="h-[18px] w-[18px]" />
        </span>
        <span className="min-w-0 flex-1">
          {terpilih ? (
            <>
              <span className="block truncate text-base font-bold text-slate-900">{terpilih.nama}</span>
              {terpilih.rw && <span className="block text-sm text-slate-600">{terpilih.rw}</span>}
            </>
          ) : (
            <span className="block truncate text-base text-slate-500">{daftar.length ? placeholder : "Daftar jalan belum tersedia"}</span>
          )}
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${buka ? "rotate-180" : ""}`} />
      </button>

      {buka && (
        <>
          <div className="fixed inset-0 z-[90] bg-slate-950/50 sm:hidden" onClick={tutup} aria-hidden="true" />
          <div
            ref={panel}
            className="fixed inset-x-0 bottom-0 z-[95] flex max-h-[75dvh] flex-col rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:absolute sm:inset-x-0 sm:bottom-auto sm:top-full sm:z-[60] sm:mt-2 sm:max-h-[360px] sm:rounded-2xl sm:border sm:border-slate-200 sm:pb-0 sm:shadow-xl"
          >
            <div className="flex items-center justify-between px-4 pb-2 pt-4 sm:hidden">
              <p className="text-base font-bold text-slate-900">{judul}</p>
              <button
                type="button"
                onClick={tutup}
                aria-label="Tutup"
                className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Pencarian baru berguna kalau daftarnya panjang */}
            {daftar.length > 7 && (
              <div className="relative px-3 pb-1 sm:pt-3">
                <Search className="pointer-events-none absolute left-6 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 sm:mt-1" />
                <input
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  placeholder="Cari jalan atau perumahan"
                  aria-label="Cari jalan atau perumahan"
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-base outline-none placeholder:text-slate-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            )}

            <div id={idDaftar} role="listbox" aria-label={judul} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              {hasil.map((a) => {
                const dipilih = a.id === terpilih?.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="option"
                    aria-selected={dipilih}
                    onClick={() => pilih(a)}
                    className={`flex min-h-[52px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left outline-none transition hover:bg-slate-50 focus-visible:bg-blue-50 ${dipilih ? "bg-blue-50" : ""}`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] font-semibold text-slate-900">{a.nama}</span>
                      <span className="block text-sm text-slate-600">
                        {a.rw}
                        {tergenang?.has(a.nama) && <span className="font-bold text-red-700">{a.rw ? " · " : ""}Sedang tergenang</span>}
                      </span>
                    </span>
                    <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold ${WARNA_ZONA[a.zona]}`}>{LABEL_ZONA[a.zona]}</span>
                    <Check className={`h-5 w-5 shrink-0 text-blue-600 ${dipilih ? "" : "invisible"}`} />
                  </button>
                );
              })}
              {hasil.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-slate-500">Tidak ada jalan atau perumahan bernama &ldquo;{cari}&rdquo;.</p>
              )}
            </div>

            {(catatanKaki || terpilih) && (
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-2.5 text-sm text-slate-600">
                <span>{catatanKaki}</span>
                {terpilih && (
                  <button type="button" onClick={() => pilih(null)} className="shrink-0 rounded-md px-2 py-1.5 font-semibold text-blue-700 hover:bg-blue-50">
                    Hapus pilihan
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
