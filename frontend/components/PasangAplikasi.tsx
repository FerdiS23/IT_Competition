"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type AjakanPasang = Event & { prompt: () => Promise<void> };

// Mendaftarkan service worker (halaman tetap terbuka tanpa internet) dan
// menawarkan pemasangan ke layar utama jika browser mendukungnya.
export default function PasangAplikasi() {
  const [ajakan, setAjakan] = useState<AjakanPasang | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      navigator.serviceWorker?.register("/sw.js").catch(() => {});
    } else {
      // Saat `npm run dev` berkas berubah terus: buang simpanan dari `npm run start` sebelumnya
      navigator.serviceWorker?.getRegistrations().then((daftar) => daftar.forEach((d) => d.unregister()));
      if ("caches" in window) caches.keys().then((nama) => nama.forEach((n) => caches.delete(n)));
    }

    const tangkap = (e: Event) => {
      e.preventDefault();
      setAjakan(e as AjakanPasang);
    };
    const selesai = () => setAjakan(null);
    window.addEventListener("beforeinstallprompt", tangkap);
    window.addEventListener("appinstalled", selesai);
    return () => {
      window.removeEventListener("beforeinstallprompt", tangkap);
      window.removeEventListener("appinstalled", selesai);
    };
  }, []);

  if (!ajakan) return null;

  return (
    <section className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" aria-label="Pasang di HP">
      <Image src="/ikon/192.png" alt="" width={48} height={48} className="rounded-xl" />
      <div className="min-w-0 flex-1 basis-52">
        <h2 className="text-base font-bold text-slate-900">Simpan SiagaGenang di layar utama</h2>
        <p className="text-sm text-slate-600">Panduan, kontak darurat, dan data terakhir tetap bisa dibuka saat internet mati.</p>
      </div>
      <button
        type="button"
        onClick={() => {
          ajakan.prompt();
          setAjakan(null);
        }}
        className="min-h-[48px] rounded-xl bg-navy-900 px-5 text-base font-bold text-white transition-colors hover:bg-navy-800"
      >
        Pasang
      </button>
    </section>
  );
}
