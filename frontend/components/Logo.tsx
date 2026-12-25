import { Waves } from "lucide-react";

export default function Logo({ kecil = false }: { kecil?: boolean }) {
  return (
    <a href="#" className="flex items-center gap-2.5" aria-label="SiagaGenang, ke beranda">
      <span
        className={`grid place-items-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-900/40 ${
          kecil ? "h-9 w-9" : "h-10 w-10"
        }`}
      >
        <Waves className={kecil ? "h-5 w-5" : "h-[22px] w-[22px]"} strokeWidth={2.4} />
      </span>
      <span className="leading-tight">
        <span className={`block font-extrabold tracking-tight text-white ${kecil ? "text-lg" : "text-xl"}`}>
          Siaga<span className="text-sky-300">Genang</span>
        </span>
        {!kecil && <span className="block text-xs font-medium text-slate-400">Siaga banjir dari RT</span>}
      </span>
    </a>
  );
}
