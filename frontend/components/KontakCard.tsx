import { Building2, Phone, PhoneCall, ShieldCheck } from "lucide-react";
import { KONTAK } from "@/lib/data";

const IKON = [PhoneCall, ShieldCheck, Building2];

export default function KontakCard() {
  return (
    <section
      id="kontak"
      className="mt-6 rounded-2xl bg-white p-5 shadow-xl shadow-navy-950/20 sm:p-6 lg:flex lg:items-center lg:gap-8"
    >
      <div className="flex items-start gap-3 lg:w-64 lg:shrink-0">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
          <Phone className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Kontak Penting</h2>
          <p className="text-sm leading-relaxed text-slate-500">Hubungi juga layanan resmi bila diperlukan.</p>
        </div>
      </div>

      <ul className="mt-4 grid flex-1 gap-3 sm:grid-cols-3 lg:mt-0">
        {KONTAK.map((k, i) => {
          const Ikon = IKON[i] ?? Phone;
          return (
            <li
              key={k.nama}
              className={`flex flex-col gap-3 rounded-xl p-3 ring-1 ${
                k.utama ? "bg-red-50/60 ring-red-100" : "ring-slate-200"
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    k.utama ? "bg-red-600 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Ikon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-slate-900">{k.nama}</p>
                  <p className="text-xs text-slate-500">{k.keterangan}</p>
                </div>
              </div>
              <a
                href={`tel:${k.nomor.replace(/[^0-9]/g, "")}`}
                className={`shrink-0 rounded-lg px-3 py-2 text-center text-sm font-bold transition ${
                  k.utama
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-white text-slate-800 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
                aria-label={`Telepon ${k.nama} ${k.nomor}`}
              >
                {k.nomor}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
