import { Droplets } from "@/components/ikon";
import { LABEL_ZONA, WARNA_ZONA } from "@/lib/zona";

// Label "Zona 1 · Kena duluan" di kartu tugas evakuasi dan warga rentan
export default function ZonaLencana({ zona, area }: { zona: number | null; area?: string | null }) {
  if (!zona) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${WARNA_ZONA[zona] ?? WARNA_ZONA[2]}`}>
      <Droplets className="h-3.5 w-3.5" />
      {area ? `${area} · ` : ""}Zona {zona} · {LABEL_ZONA[zona]}
    </span>
  );
}
