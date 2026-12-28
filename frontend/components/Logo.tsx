import Image from "next/image";
import Link from "next/link";

export default function Logo({ kecil = false }: { kecil?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="sr-only">Ke beranda</span>
      <Image src="/logo-ikon.png" alt="" width={416} height={372} priority className={kecil ? "h-9 w-auto" : "h-11 w-auto"} />
      <span className="leading-tight">
        <span className={`block font-extrabold tracking-tight text-white ${kecil ? "text-lg" : "text-xl"}`}>SiagaGenang</span>
        {!kecil && <span className="block whitespace-nowrap text-[0.6875rem] font-medium text-slate-300">Siaga dari RT, selamat bersama</span>}
      </span>
    </Link>
  );
}
