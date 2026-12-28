import { Camera } from "lucide-react";

// Potongan formulir yang dipakai bersama oleh Jemput Evakuasi dan Lapor Genangan

export const kelasInput =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function Bagian({ nomor, judul, children }: { nomor: number; judul: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 text-lg font-bold text-slate-900">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm text-white">{nomor}</span>
        {judul}
      </h2>
      {children}
    </section>
  );
}

export function PesanGalat({ id, pesan }: { id: string; pesan?: string }) {
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-600" aria-live="polite">
      {pesan}
    </p>
  );
}

// Pilihan bergambar kolom air (dipakai untuk ketinggian air)
export function PilihKetinggian({
  pilihan,
  nilai,
  onChange,
  idGalat,
}: {
  pilihan: readonly { id: string; label: string; tinggi: number }[];
  nilai: string;
  onChange: (v: string) => void;
  idGalat: string;
}) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="radiogroup" aria-label="Ketinggian air" aria-describedby={idGalat}>
      {pilihan.map((k) => {
        const dipilih = nilai === k.id;
        return (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={dipilih}
            onClick={() => onChange(k.id)}
            className={`flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-sm font-semibold transition ${
              dipilih ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className="flex h-10 w-6 items-end overflow-hidden rounded-md border border-slate-300 bg-white">
              <span className="w-full bg-blue-500/80" style={{ height: `${k.tinggi * 20}%` }} />
            </span>
            {k.label}
          </button>
        );
      })}
    </div>
  );
}

// Unggah foto dengan tombol yang ramah sentuh
export function UnggahFoto({
  foto,
  onChange,
  idGalat,
}: {
  foto: File | null;
  onChange: (f: File | null) => void;
  idGalat: string;
}) {
  return (
    <>
      <label
        htmlFor="foto"
        className="mt-1.5 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-600 transition hover:bg-slate-50"
      >
        <Camera className="h-5 w-5 shrink-0 text-slate-500" />
        <span className="truncate">{foto ? foto.name : "Ambil atau pilih foto"}</span>
      </label>
      <input
        id="foto"
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-describedby={idGalat}
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </>
  );
}
