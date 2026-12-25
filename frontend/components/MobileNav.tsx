import { House, LifeBuoy, Map, Phone, Tent } from "lucide-react";

const KIRI = [
  { label: "Beranda", href: "#", ikon: House, aktif: true },
  { label: "Peta", href: "#peta", ikon: Map },
];
const KANAN = [
  { label: "Posko", href: "#posko", ikon: Tent },
  { label: "Kontak", href: "#kontak", ikon: Phone },
];

function Item({ label, href, ikon: Ikon, aktif }: { label: string; href: string; ikon: typeof House; aktif?: boolean }) {
  return (
    <a
      href={href}
      aria-current={aktif ? "page" : undefined}
      className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold ${
        aktif ? "text-navy-900" : "text-slate-500"
      }`}
    >
      <Ikon className="h-5 w-5" />
      {label}
    </a>
  );
}

export default function MobileNav() {
  return (
    <nav
      aria-label="Menu bawah"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(6,26,46,0.12)] backdrop-blur lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2">
        {KIRI.map((i) => (
          <Item key={i.label} {...i} />
        ))}
        <a href="#jemput" className="-mt-6 flex flex-col items-center gap-1 pb-2 text-[11px] font-bold text-brand-600">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/40 ring-4 ring-white">
            <LifeBuoy className="h-6 w-6" />
          </span>
          Jemput
        </a>
        {KANAN.map((i) => (
          <Item key={i.label} {...i} />
        ))}
      </div>
    </nav>
  );
}
