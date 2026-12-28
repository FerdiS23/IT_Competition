"use client";

import Link from "next/link";
import { ChevronRight, LifeBuoy } from "@/components/ikon";
import { KUNCI, useSimpanan } from "@/lib/simpanan";

// Permintaan jemput yang pernah dikirim dari HP ini, supaya warga tidak perlu mengingat kodenya
export default function JemputSaya() {
  const [kode] = useSimpanan<string[]>(KUNCI.jemput);
  if (!kode?.length) return null;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5" aria-label="Permintaanku">
      <h2 className="text-base font-bold text-slate-900">Permintaan jemputku</h2>
      <ul className="mt-2 space-y-2">
        {kode.map((k) => (
          <li key={k}>
            <Link href={`/jemput/${k}`} className="flex min-h-[52px] items-center gap-3 rounded-xl border border-slate-300 px-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50">
              <LifeBuoy className="h-6 w-6 text-blue-700" />
              <span className="angka flex-1 font-bold">{k}</span>
              Lihat status <ChevronRight className="h-4 w-4 text-slate-600" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
