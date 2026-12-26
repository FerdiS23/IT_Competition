
import { Building2, Phone, PhoneCall, ShieldCheck } from "lucide-react";
import { KONTAK } from "@/lib/data";

const IKON = [PhoneCall, ShieldCheck, Building2];

export default function KontakCard() {
  return (
    <section
      id="kontak"
      className="mt-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 lg:flex lg:items-center lg:gap-7"
    >
      <div className="flex items-start gap-3 lg:w-60 lg:shrink-0">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600 ring-1 ring-red-100">
          <Phone className="h-5 w-5" />
        </span>

        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Kontak Penting
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Hubungi layanan resmi jika membutuhkan bantuan darurat.
          </p>
        </div>
      </div>

      <ul className="mt-5 grid flex-1 gap-3 sm:grid-cols-2 lg:mt-0 lg:grid-cols-3">
        {KONTAK.map((k, i) => {
          const Ikon = IKON[i] ?? Phone;
          const nomorTelepon = k.nomor.replace(/[^0-9+]/g, "");

          return (
            <li
              key={k.nama}
              className={`group flex min-w-0 flex-col justify-between gap-3 rounded-xl border p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                k.utama
                  ? "border-red-100 bg-red-50/70 hover:border-red-200"
                  : "border-slate-200 bg-white hover:border-sky-200 hover:bg-sky-50/30"
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    k.utama
                      ? "bg-red-600 text-white shadow-sm shadow-red-200"
                      : "bg-slate-100 text-slate-600 group-hover:bg-sky-100 group-hover:text-sky-700"
                  }`}
                >
                  <Ikon className="h-[18px] w-[18px]" />
                </span>

                <div className="min-w-0">
                  <p className="text-sm font-bold leading-snug text-slate-900">
                    {k.nama}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                    {k.keterangan}
                  </p>
                </div>
              </div>

              <a
                href={`tel:${nomorTelepon}`}
                aria-label={`Telepon ${k.nama} ${k.nomor}`}
                className={`flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-2 text-center text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                  k.utama
                    ? "bg-red-600 text-white shadow-sm hover:bg-red-700"
                    : "border border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {k.nomor}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
