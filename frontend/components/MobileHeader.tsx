import { PhoneCall } from "@/components/ikon";
import Logo from "./Logo";

export default function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-950 px-4 py-2.5 lg:hidden">
      <Logo kecil />
      <a href="tel:112" aria-label="Telepon darurat 112" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/30 px-3.5 text-base font-bold text-white">
        <PhoneCall className="h-4 w-4" /> 112
      </a>
    </header>
  );
}
