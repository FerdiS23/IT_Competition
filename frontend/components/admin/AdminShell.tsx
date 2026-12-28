"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, CircleCheck, ExternalLink, LoaderCircle, LogOut, ShieldAlert, TriangleAlert } from "lucide-react";
import { ambilToken, apiPetugas, hapusToken, kirimJson, type Notifikasi, type Petugas } from "@/lib/admin";
import { ApiError } from "@/lib/api";
import FormMasuk from "./FormMasuk";
import { halamanAwal, menuDariAlamat, menuUntuk } from "./menu";

type Pemberitahuan = { id: number; pesan: string; jenis: "sukses" | "galat" };

type KonteksPanel = {
  petugas: Petugas;
  beriTahu: (pesan: string, jenis?: Pemberitahuan["jenis"]) => void;
};

const Panel = createContext<KonteksPanel | null>(null);

export function usePanel() {
  const k = useContext(Panel);
  if (!k) throw new Error("usePanel harus dipakai di dalam AdminShell");
  return k;
}

function Inisial({ nama }: { nama: string }) {
  const huruf = nama
    .split(/\s+/)
    .filter((k) => /^[A-Za-z]/.test(k))
    .slice(0, 2)
    .map((k) => k[0])
    .join("")
    .toUpperCase();
  return <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-500/20 text-xs font-bold text-sky-200">{huruf || "P"}</span>;
}

function LoncengNotifikasi() {
  const router = useRouter();
  const [data, setData] = useState<{ belumDibaca: number; data: Notifikasi[] } | null>(null);
  const [terbuka, setTerbuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const muat = useCallback(() => {
    apiPetugas<{ belumDibaca: number; data: Notifikasi[] }>("/notifikasi").then(setData).catch(() => {});
  }, []);

  useEffect(() => {
    muat();
    const id = setInterval(muat, 30_000);
    return () => clearInterval(id);
  }, [muat]);

  useEffect(() => {
    const tutup = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setTerbuka(false);
    document.addEventListener("mousedown", tutup);
    return () => document.removeEventListener("mousedown", tutup);
  }, []);

  const buka = async (n: Notifikasi) => {
    setTerbuka(false);
    if (!n.dibaca) {
      kirimJson(`/notifikasi/${n.id}/baca`, "PATCH").then(muat).catch(() => {});
    }
    if (n.tautan) router.push(n.tautan.startsWith("/admin") ? n.tautan : `/admin${n.tautan}`);
  };

  const bacaSemua = async () => {
    await kirimJson("/notifikasi/baca-semua", "PATCH").catch(() => {});
    muat();
  };

  const jumlah = data?.belumDibaca ?? 0;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setTerbuka((t) => !t)}
        aria-label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : "Notifikasi"}
        aria-expanded={terbuka}
        className="relative grid h-10 w-10 place-items-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
      >
        <Bell className="h-5 w-5" />
        {jumlah > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-xs font-bold text-white">
            {jumlah > 9 ? "9+" : jumlah}
          </span>
        )}
      </button>

      {terbuka && (
        <div className="absolute right-0 z-50 mt-2 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-bold text-slate-900">Notifikasi</p>
            {jumlah > 0 && (
              <button type="button" onClick={bacaSemua} className="text-xs font-semibold text-blue-600 hover:underline">
                Tandai semua dibaca
              </button>
            )}
          </div>
          <ul className="max-h-[420px] overflow-y-auto">
            {!data?.data.length && <li className="px-4 py-8 text-center text-sm text-slate-500">Belum ada notifikasi.</li>}
            {data?.data.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => buka(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-slate-50 ${n.dibaca ? "" : "bg-blue-50/50"}`}>
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.dibaca ? "bg-transparent" : n.tipe === "peringatan" ? "bg-red-500" : "bg-brand-500"}`} />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-slate-900">{n.judul}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">{n.pesan}</span>
                    <span className="mt-1 block text-xs text-slate-300">{n.waktu}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [petugas, setPetugas] = useState<Petugas | null>(null);
  const [perluMasuk, setPerluMasuk] = useState(false);
  const [pesanMasuk, setPesanMasuk] = useState<string | null>(null);
  const [pemberitahuan, setPemberitahuan] = useState<Pemberitahuan[]>([]);
  const [keluarMemuat, setKeluarMemuat] = useState(false);

  useEffect(() => {
    if (!ambilToken()) {
      const habis = new URLSearchParams(window.location.search).get("sesi") === "habis";
      if (habis) setPesanMasuk("Sesi kamu sudah berakhir. Silakan masuk lagi.");
      setPerluMasuk(true);
      return;
    }
    apiPetugas<Petugas>("/me")
      .then(setPetugas)
      .catch((err) => {
        // Sesi habis (401) sudah ditangani apiPetugas; sisanya biasanya server belum berjalan
        if (err instanceof ApiError && err.status === 401) return;
        setPesanMasuk(err instanceof ApiError ? err.message : "Terjadi kesalahan. Coba lagi.");
        setPerluMasuk(true);
      });
  }, []);

  const beriTahu = useCallback((pesan: string, jenis: Pemberitahuan["jenis"] = "sukses") => {
    const id = Date.now() + Math.random();
    setPemberitahuan((p) => [...p, { id, pesan, jenis }]);
    setTimeout(() => setPemberitahuan((p) => p.filter((x) => x.id !== id)), 4500);
  }, []);

  const keluar = async () => {
    setKeluarMemuat(true);
    await kirimJson("/logout", "POST").catch(() => {});
    hapusToken();
    setKeluarMemuat(false);
    setPesanMasuk(null);
    setPetugas(null);
    setPerluMasuk(true);
    router.replace("/admin");
  };

  // Tim evakuasi dan pengelola posko tidak punya halaman Ringkasan: langsung ke halaman tugasnya
  useEffect(() => {
    if (petugas && pathname === "/admin" && !["admin_kelurahan", "ketua_rt", "ketua_rw"].includes(petugas.role)) {
      router.replace(halamanAwal(petugas.role));
    }
  }, [petugas, pathname, router]);

  if (!petugas && perluMasuk) {
    return (
      <FormMasuk
        pesanAwal={pesanMasuk}
        onMasuk={(p) => {
          setPerluMasuk(false);
          setPetugas(p);
          if (window.location.search) router.replace(pathname);
        }}
      />
    );
  }

  if (!petugas) {
    return (
      <div className="grid min-h-screen place-items-center bg-[#F4F7FB] text-sm text-slate-500">
        <span className="inline-flex items-center gap-2">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Memeriksa sesi petugas...
        </span>
      </div>
    );
  }

  const menu = menuUntuk(petugas.role);
  const menuIni = menuDariAlamat(pathname);
  const boleh = !menuIni || menuIni.peran.includes(petugas.role);
  const wilayah = petugas.rt ? `${petugas.rt.nama} / ${petugas.rw?.nama ?? ""}` : petugas.rw ? petugas.rw.nama : "Kel. Katimbang";

  return (
    <Panel.Provider value={{ petugas, beriTahu }}>
      <div className="min-h-screen bg-[#F4F7FB]">
        {/* Sidebar laptop */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col overflow-y-auto bg-navy-950 px-4 py-5 text-white lg:flex">
          <Link href={halamanAwal(petugas.role)} className="flex items-center gap-2.5 px-2">
            <Image src="/logo-ikon.png" alt="" width={416} height={372} className="h-11 w-auto" />
            <span className="leading-tight">
              <span className="block text-lg font-extrabold">
                SiagaGenang
              </span>
              <span className="block text-xs font-medium text-slate-300">Panel Petugas</span>
            </span>
          </Link>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3">
            <Inisial nama={petugas.nama} />
            <span className="min-w-0">
              <span className="block text-sm font-bold leading-snug">{petugas.nama}</span>
              <span className="mt-0.5 block text-xs leading-snug text-slate-300">
                {wilayah}
              </span>
            </span>
          </div>

          <nav className="mt-6 flex-1 space-y-1" aria-label="Menu petugas">
            {menu.map(({ label, href, ikon: Ikon }) => {
              const aktif = menuIni?.href === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={aktif ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    aktif ? "bg-white font-bold text-navy-950" : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Ikon className={`h-[18px] w-[18px] ${aktif ? "text-navy-950" : "text-slate-300"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 space-y-1 border-t border-white/10 pt-4">
            <Link href="/" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white">
              <ExternalLink className="h-[18px] w-[18px] text-slate-300" /> Lihat situs warga
            </Link>
            <button
              type="button"
              onClick={keluar}
              disabled={keluarMemuat}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-300 hover:bg-red-500/10"
            >
              {keluarMemuat ? <LoaderCircle className="h-[18px] w-[18px] animate-spin" /> : <LogOut className="h-[18px] w-[18px]" />} Keluar
            </button>
          </div>
        </aside>

        <div className="lg:pl-[256px]">
          {/* Header HP */}
          <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950 text-white lg:hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <Inisial nama={petugas.nama} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{petugas.nama}</span>
                  <span className="block truncate text-xs text-slate-300">{petugas.roleLabel}</span>
                </span>
              </div>
              <button type="button" onClick={keluar} className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-white/15">
                <LogOut className="h-4 w-4" /> Keluar
              </button>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Menu petugas">
              {menu.map(({ label, href, ikon: Ikon }) => {
                const aktif = menuIni?.href === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={aktif ? "page" : undefined}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold ${aktif ? "bg-white text-navy-950" : "text-slate-200"}`}
                  >
                    <Ikon className="h-4 w-4" /> {label}
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* Bilah atas */}
          <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 pt-5 sm:px-6 lg:px-8 lg:pt-7">
            <p className="text-sm text-slate-600">
              {petugas.roleLabel}, {wilayah}
            </p>
            <div className="flex items-center gap-2">
              <LoncengNotifikasi />
            </div>
          </div>

          <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-5 sm:px-6 lg:px-8">
            {boleh ? (
              children
            ) : pathname === "/admin" ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Membuka halaman tugasmu...
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <ShieldAlert className="mx-auto h-10 w-10 text-slate-300" />
                <h1 className="mt-3 text-lg font-bold text-slate-900">Halaman ini bukan untuk peranmu</h1>
                <p className="mt-1 text-sm text-slate-500">
                  {petugas.roleLabel} tidak memiliki akses ke {menuIni?.label}.
                </p>
                <Link href={halamanAwal(petugas.role)} className="mt-5 inline-flex rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white">
                  Ke halaman utama saya
                </Link>
              </div>
            )}
          </main>
        </div>

        {/* Pemberitahuan singkat */}
        <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
          {pemberitahuan.map((p) => (
            <div
              key={p.id}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
                p.jenis === "sukses" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
              }`}
            >
              {p.jenis === "sukses" ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" /> : <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />}
              {p.pesan}
            </div>
          ))}
        </div>
      </div>
    </Panel.Provider>
  );
}
