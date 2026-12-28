import Image from "next/image";

export default function Logo({ kecil = false }: { kecil?: boolean }) {
  return (
    <a href="/" className="flex items-center gap-2.5" aria-label="SiagaGenang, ke beranda">
      <Image src="/logo-ikon.png" alt="" width={416} height={372} priority className={kecil ? "h-9 w-auto" : "h-11 w-auto"} />
      <span className="leading-tight">
        <span className={`block font-extrabold tracking-tight text-white ${kecil ? "text-lg" : "text-xl"}`}>
          SiagaGenang
        </span>
        {!kecil && <span className="block whitespace-nowrap text-[11px] font-medium text-slate-300">Siaga dari RT, selamat bersama</span>}
      </span>
    </a>
  );
}
