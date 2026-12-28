import { PhoneCall } from "@/components/ikon";
import { KONTAK, nomorTelepon } from "@/lib/data";

// Versi ringkas untuk kolom samping formulir. Hanya nomor yang sudah bisa dihubungi.
export default function KontakRingkas() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 className="text-base font-bold text-slate-900">Butuh bicara langsung?</h2>
      <ul className="mt-3 space-y-2">
        {KONTAK.filter(nomorTelepon).map((k) => (
          <li key={k.nama}>
            <a href={`tel:${nomorTelepon(k)}`} className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl px-4 py-2 transition-colors ${k.utama ? "bg-red-50 text-red-900 hover:bg-red-100" : "border border-slate-300 text-slate-900 hover:bg-slate-50"}`}>
              <span className="min-w-0 text-sm">
                <span className="block font-semibold">{k.nama}</span>
                <span className="block text-xs">{k.keterangan}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-lg font-bold">
                <PhoneCall className="h-4 w-4" /> {k.nomor}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
