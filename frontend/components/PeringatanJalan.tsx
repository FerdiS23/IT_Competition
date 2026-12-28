"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, Eye, LifeBuoy, Tent, TriangleAlert, WhatsApp } from "@/components/ikon";
import { hitungPeringatan } from "@/lib/peringatan";
import { LABEL_ZONA } from "@/lib/zona";
import { useDataPublik } from "./DataPublik";
import PilihJalan from "./PilihJalan";
import TombolKonfirmasi from "./TombolKonfirmasi";

const KUNCI = "siagagenang_jalanku";

const GAYA = {
  tergenang: { kotak: "border-red-300 bg-red-50 text-red-900", ikon: TriangleAlert, WhatsApp },
  bersiap: { kotak: "border-orange-300 bg-orange-50 text-orange-900", ikon: TriangleAlert, WhatsApp },
  pantau: { kotak: "border-blue-200 bg-blue-50 text-blue-900", ikon: Eye },
  aman: { kotak: "border-emerald-200 bg-emerald-50 text-emerald-900", ikon: CircleCheck },
};

// Warga memilih jalannya sekali (tersimpan di HP), lalu melihat peringatan khusus jalan itu
export default function PeringatanJalan({ tegak = false }: { tegak?: boolean }) {
  const { AREA, GENANGAN, STATUS_UTAMA, ZONA_RW } = useDataPublik();
  const [nama, setNama] = useState("");

  useEffect(() => {
    try {
      setNama(localStorage.getItem(KUNCI) ?? "");
    } catch {
      /* penyimpanan browser tidak tersedia */
    }
  }, []);

  const pilih = (v: string) => {
    setNama(v);
    try {
      localStorage.setItem(KUNCI, v);
    } catch {
      /* abaikan */
    }
  };

  const jalan = AREA.find((a) => a.nama === nama);
  const tergenang = new Set(GENANGAN.flatMap((g) => (g.area ? [g.area] : [])));
  const genangan = GENANGAN.find((g) => g.area === jalan?.nama);
  const status = ZONA_RW.find((z) => z.rw === jalan?.rw)?.status ?? STATUS_UTAMA;
  const p = jalan ? hitungPeringatan(jalan, AREA, GENANGAN, status) : null;
  const gaya = p ? GAYA[p.tingkat] : null;
  const Ikon = gaya?.ikon;

  const bagikan = () => {
    if (!p) return;
    const teks = `*${p.judul}*\n${p.pesan}\n\nPantau di SiagaGenang: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(teks)}`, "_blank", "noopener");
  };

  return (
    <section className={`rounded-2xl bg-white p-4 text-slate-900 sm:p-6 ${tegak ? "" : "border border-slate-200"}`} aria-label="Peringatan untuk jalanku">
      <div className={`grid gap-4 ${tegak ? "" : "sm:grid-cols-[1fr_minmax(0,360px)] sm:items-center"}`}>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Bagaimana kondisi jalanku?</h2>
          {!jalan && <p className="mt-0.5 text-sm text-slate-600">Cukup pilih sekali. Setelah itu peringatan untuk jalanmu langsung tampil di sini.</p>}
        </div>
        <PilihJalan id="jalanku" daftar={AREA} terpilih={jalan ?? null} onChange={(a) => pilih(a?.nama ?? "")} tergenang={tergenang} catatanKaki={jalan ? undefined : "Jalanmu tidak ada? Hubungi Ketua RT."} />
      </div>

      <div aria-live="polite">
        {p && gaya && Ikon && jalan ? (
          <div className={`mt-4 rounded-xl border p-4 ${gaya.kotak}`}>
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <Ikon className="h-5 w-5 shrink-0" /> {p.judul}
            </p>
            <p className="mt-1 text-sm leading-relaxed sm:text-[15px]">{p.pesan}</p>
            <p className="mt-2 text-xs">Zona {jalan.zona} · {LABEL_ZONA[jalan.zona]}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tingkat === "tergenang" && (
                <Link href="/jemput" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
                  <LifeBuoy isi className="h-6 w-6" /> Minta jemput
                </Link>
              )}
              {(p.tingkat === "tergenang" || p.tingkat === "bersiap") && (
                <Link href="/posko" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50">
                  <Tent className="h-4 w-4" /> Lihat posko
                </Link>
              )}
              <button type="button" onClick={bagikan} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-50">
                <WhatsApp className="h-5 w-5 text-emerald-600" /> Bagikan ke WhatsApp
              </button>
            </div>
            {genangan && <TombolKonfirmasi key={genangan.id} genangan={genangan} />}
          </div>
        ) : null}
      </div>
    </section>
  );
}
