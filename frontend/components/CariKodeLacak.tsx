"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Kotak untuk membuka status permintaan jemput dengan kode lacak
export default function CariKodeLacak() {
  const router = useRouter();
  const [kode, setKode] = useState("");
  const [galat, setGalat] = useState<string | null>(null);

  const cari = (e: React.FormEvent) => {
    e.preventDefault();
    const bersih = kode.trim().toUpperCase().replace(/\s+/g, "");
    if (!/^JMP-[A-Z0-9]{4,10}$/.test(bersih)) {
      setGalat("Format kode lacak seperti JMP-AB12C.");
      return;
    }
    router.push(`/jemput/${bersih}`);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="text-base font-bold text-slate-900">Sudah pernah minta jemput?</h2>
      <p className="mt-1 text-sm text-slate-600">Masukkan kode lacak untuk melihat status penjemputan.</p>
      <form onSubmit={cari} className="mt-3 flex gap-2">
        <label htmlFor="kode-lacak" className="sr-only">
          Kode lacak
        </label>
        <input
          id="kode-lacak"
          value={kode}
          onChange={(e) => {
            setKode(e.target.value);
            setGalat(null);
          }}
          placeholder="JMP-XXXXX"
          autoCapitalize="characters"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-base font-semibold uppercase tracking-wide outline-none placeholder:normal-case placeholder:tracking-normal focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-navy-900 px-4 text-sm font-semibold text-white hover:bg-navy-800"
        >
          Lacak
        </button>
      </form>
      {galat && <p className="mt-1.5 text-sm font-semibold text-red-700">{galat}</p>}
    </section>
  );
}
