import { LifeBuoy, Users } from "lucide-react";
import { RINGKASAN } from "@/lib/data";

export default function JemputCard() {
  return (
    <section
      id="jemput"
      className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-[#f46a2a] to-[#d9480f] p-6 text-white shadow-xl shadow-brand-600/30"
    >
      {/* Ornamen gelombang */}
      <svg aria-hidden viewBox="0 0 400 120" className="absolute -bottom-2 left-0 w-full opacity-20">
        <path d="M0 60 C 60 30, 120 90, 200 60 S 340 30, 400 60 V120 H0 Z" fill="#ffffff" />
        <path d="M0 85 C 70 60, 130 110, 210 85 S 350 60, 400 85 V120 H0 Z" fill="#ffffff" opacity="0.6" />
      </svg>

      <div className="relative flex flex-1 flex-col">
        <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/20 ring-1 ring-white/30">
          <LifeBuoy className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-xl font-extrabold leading-snug">Terjebak banjir dan tidak bisa keluar rumah?</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-orange-50">
          Minta jemput tim evakuasi. Bisa untuk diri sendiri, keluarga, atau tetangga, tanpa perlu login.
        </p>
        <div className="mt-auto pt-6">
        <a
          href="#jemput"
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-base font-bold text-brand-600 shadow-lg shadow-black/10 transition hover:bg-orange-50"
        >
          <LifeBuoy className="h-5 w-5" />
          Minta Jemput Evakuasi
        </a>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-orange-50">
          <Users className="h-4 w-4" />
          {RINGKASAN.permintaanJemputAktif} permintaan sedang ditangani tim evakuasi
        </p>
        </div>
      </div>
    </section>
  );
}
