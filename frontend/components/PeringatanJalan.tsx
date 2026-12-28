"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CircleCheck, Eye, LifeBuoy, Tent, TriangleAlert, WhatsApp } from "@/components/ikon";
import { mintaIzinNotifikasi, notifikasiDiizinkan, notifikasiTersedia } from "@/lib/notifikasi";
import { KUNCI, useSimpanan } from "@/lib/simpanan";
import { LABEL_ZONA } from "@/lib/zona";
import { useDataPublik } from "./DataPublik";
import PilihJalan from "./PilihJalan";
import TombolKonfirmasi from "./TombolKonfirmasi";
import { usePeringatanJalanku } from "./usePeringatanJalanku";

const GAYA = {
  tergenang: { kotak: "border-red-300 bg-red-50 text-red-900", ikon: TriangleAlert },
  bersiap: { kotak: "border-orange-300 bg-orange-50 text-orange-900", ikon: TriangleAlert },
  pantau: { kotak: "border-blue-200 bg-blue-50 text-blue-900", ikon: Eye },
  aman: { kotak: "border-emerald-200 bg-emerald-50 text-emerald-900", ikon: CircleCheck },
};

// Sakelar notifikasi ketika kondisi jalan memburuk (dikirim oleh PemantauJalan)
function SakelarNotifikasi() {
  const [dipilih, setAktif] = useSimpanan<boolean>(KUNCI.peringatan);
  const [ditolak, setDitolak] = useState(false);

  if (!notifikasiTersedia()) return null;
  const aktif = dipilih === true && notifikasiDiizinkan(); // izin bisa dicabut lewat pengaturan browser

  const ubah = async () => {
    if (aktif) return setAktif(false);
    const boleh = await mintaIzinNotifikasi();
    setAktif(boleh);
    setDitolak(!boleh);
  };

  return (
    <div className="mt-3">
      <button
        type="button"
        role="switch"
        aria-checked={aktif}
        onClick={ubah}
        className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-slate-300 px-3.5 text-left text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
      >
        <Bell isi={aktif} className={`h-6 w-6 shrink-0 ${aktif ? "text-blue-700" : "text-slate-600"}`} />
        <span className="flex-1">Beri tahu saya kalau kondisi memburuk</span>
        <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${aktif ? "bg-blue-700" : "bg-slate-400"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-[left] ${aktif ? "left-[22px]" : "left-0.5"}`} />
        </span>
      </button>
      <p className="mt-1.5 text-sm text-slate-600" aria-live="polite">
        {ditolak
          ? "Izin notifikasi ditolak. Aktifkan lagi lewat pengaturan situs di browser."
          : aktif
            ? "Aktif selama SiagaGenang masih terbuka di HP-mu, juga saat kamu memakai aplikasi lain."
            : ""}
      </p>
    </div>
  );
}

// Warga memilih jalannya sekali (tersimpan di HP), lalu melihat peringatan khusus jalan itu
export default function PeringatanJalan({ tegak = false }: { tegak?: boolean }) {
  const { AREA, GENANGAN } = useDataPublik();
  const { jalan, pilihJalan, genangan, peringatan: p } = usePeringatanJalanku();
  const tergenang = new Set(GENANGAN.flatMap((g) => (g.area ? [g.area] : [])));
  const gaya = p ? GAYA[p.tingkat] : null;
  const Ikon = gaya?.ikon;

  const bagikan = () => {
    if (!p) return;
    const teks = `*${p.judul}*\n${p.pesan}\n\nPantau di SiagaGenang: ${window.location.origin}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(teks)}`, "_blank", "noopener");
  };

  return (
    <section className={`rounded-2xl bg-white p-4 text-slate-900 sm:p-6 ${tegak ? "" : "border border-slate-200"}`} aria-label="Peringatan untuk jalanku">
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-4 ${tegak ? "" : "sm:grid-cols-[1fr_minmax(0,360px)] sm:items-center"}`}>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Bagaimana kondisi jalanku?</h2>
          {!jalan && <p className="mt-0.5 text-sm text-slate-600">Cukup pilih sekali. Setelah itu peringatan untuk jalanmu langsung tampil di sini.</p>}
        </div>
        <PilihJalan
          id="jalanku"
          daftar={AREA}
          terpilih={jalan}
          onChange={(a) => pilihJalan(a?.nama ?? "")}
          tergenang={tergenang}
          catatanKaki={jalan ? undefined : "Jalanmu tidak ada? Hubungi Ketua RT."}
        />
      </div>

      <div aria-live="polite">
        {p && gaya && Ikon && jalan ? (
          <div className={`mt-4 rounded-xl border p-4 ${gaya.kotak}`}>
            <p className="flex items-center gap-2 text-lg font-extrabold">
              <Ikon className="h-5 w-5 shrink-0" /> {p.judul}
            </p>
            <p className="mt-1 text-sm leading-relaxed sm:text-[0.9375rem]">{p.pesan}</p>
            <p className="mt-2 text-xs">
              Zona {jalan.zona} · {LABEL_ZONA[jalan.zona]}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {p.tingkat === "tergenang" && (
                <Link href="/jemput" className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700">
                  <LifeBuoy isi className="h-6 w-6" /> Minta jemput
                </Link>
              )}
              {(p.tingkat === "tergenang" || p.tingkat === "bersiap") && (
                <Link
                  href="/posko"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 ring-1 ring-slate-300 hover:bg-slate-50"
                >
                  <Tent className="h-4 w-4" /> Lihat posko
                </Link>
              )}
              <button
                type="button"
                onClick={bagikan}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-50"
              >
                <WhatsApp className="h-5 w-5 text-emerald-600" /> Bagikan ke WhatsApp
              </button>
            </div>
            {genangan && <TombolKonfirmasi key={genangan.id} genangan={genangan} />}
          </div>
        ) : null}
      </div>
      {jalan && <SakelarNotifikasi />}
    </section>
  );
}
