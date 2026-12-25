import { Bell } from "lucide-react";
import Logo from "./Logo";

export default function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-navy-950/85 px-4 py-3 backdrop-blur-md lg:hidden">
      <Logo kecil />
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Notifikasi, 3 baru"
          className="relative grid h-10 w-10 place-items-center rounded-xl text-slate-200 ring-1 ring-white/15"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
            3
          </span>
        </button>
        <a
          href="#masuk"
          className="rounded-xl px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/15"
        >
          Masuk
        </a>
      </div>
    </header>
  );
}
