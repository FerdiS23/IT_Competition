import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-12 rounded-2xl bg-navy-950 p-5 text-slate-300 sm:p-8">
      <div className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-start md:gap-14">
        <Logo />
        <p className="max-w-[65ch] text-sm leading-relaxed">
          <span className="font-semibold text-white">Situs demonstrasi.</span> Tinggi air, kapasitas posko, dan laporan banjir di sini adalah data simulasi,
          bukan kejadian sebenarnya. Dalam keadaan darurat, hubungi{" "}
          <a href="tel:112" className="font-semibold text-white underline underline-offset-4">
            112
          </a>
          .
        </p>
      </div>
      <p className="mt-6 border-t border-white/15 pt-5 text-sm">
        © 2026 Tim SiagaGenang, IT Competition 2026. Kelurahan Katimbang dan Paccerakkang, Kota Makassar.
      </p>
    </footer>
  );
}
