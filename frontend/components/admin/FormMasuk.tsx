"use client";

import { useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, LoaderCircle, LogIn, TriangleAlert } from "@/components/ikon";
import { api, ApiError } from "@/lib/api";
import { simpanToken, type Petugas } from "@/lib/admin";

// Akun demo dari seeder backend. Hanya tampil saat pengembangan (npm run dev), tidak ikut tampil di situs online.
const TAMPILKAN_DEMO = process.env.NODE_ENV === "development";
const AKUN_DEMO = [
  { peran: "Admin Kelurahan", email: "admin@siagagenang.test" },
  { peran: "Ketua RT 01 / RW 06", email: "rt01.rw06@siagagenang.test" },
  { peran: "Ketua RW 06", email: "rw06@siagagenang.test" },
  { peran: "Tim Evakuasi", email: "tim@siagagenang.test" },
  { peran: "Pengelola Posko", email: "posko.kelurahan@siagagenang.test" },
];
const SANDI_DEMO = "password";

const kelasInput =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

// Layar login panel. Muncul di alamat /admin (dan semua halaman di bawahnya) selama belum login.
export default function FormMasuk({ pesanAwal, onMasuk }: { pesanAwal: string | null; onMasuk: (petugas: Petugas) => void }) {
  const [email, setEmail] = useState("");
  const [sandi, setSandi] = useState("");
  const [lihatSandi, setLihatSandi] = useState(false);
  const [galat, setGalat] = useState<string | null>(pesanAwal);
  const [memuat, setMemuat] = useState(false);

  const masuk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !sandi) {
      setGalat("Isi email dan kata sandi.");
      return;
    }
    setMemuat(true);
    setGalat(null);
    try {
      const hasil = await api<{ token: string; user: Petugas }>("/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password: sandi }),
      });
      simpanToken(hasil.token);
      onMasuk(hasil.user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) setGalat("Email atau kata sandi salah.");
      else if (err instanceof ApiError && err.status === 429) setGalat("Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi.");
      else setGalat(err instanceof ApiError ? err.message : "Terjadi kesalahan. Coba lagi.");
      setMemuat(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#081F36] px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex items-center justify-center gap-3 text-white">
          <Image src="/logo-ikon.png" alt="" width={416} height={372} className="h-12 w-auto" />
          <span className="text-2xl font-extrabold">SiagaGenang</span>
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-xl sm:p-8">
          <h1 className="text-xl font-bold text-slate-900">Masuk ke panel</h1>
          <p className="mt-1 text-sm text-slate-600">Gunakan akun yang diberikan admin kelurahan.</p>

        <form onSubmit={masuk} noValidate className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-800">Email</label>
            <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@siagagenang.test" className={kelasInput} />
          </div>
          <div>
            <label htmlFor="sandi" className="mb-1.5 block text-sm font-semibold text-slate-800">Kata sandi</label>
            <div className="relative">
              <input
                id="sandi"
                type={lihatSandi ? "text" : "password"}
                autoComplete="current-password"
                value={sandi}
                onChange={(e) => setSandi(e.target.value)}
                className={`${kelasInput} pr-12`}
              />
              <button
                type="button"
                onClick={() => setLihatSandi((l) => !l)}
                aria-label={lihatSandi ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {lihatSandi ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {galat && (
            <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {galat}
            </p>
          )}

          <button
            type="submit"
            disabled={memuat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 py-3.5 text-[15px] font-bold text-white transition hover:bg-navy-800 disabled:opacity-70"
          >
            {memuat ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
            {memuat ? "Memeriksa..." : "Masuk"}
          </button>
        </form>

        </section>

        {TAMPILKAN_DEMO && (
          <details className="mt-4 rounded-2xl bg-white/10 p-4 text-white">
            <summary className="cursor-pointer text-sm font-semibold">Akun demo (hanya tampil saat pengembangan)</summary>
            <ul className="mt-3 space-y-2">
              {AKUN_DEMO.map((a) => (
                <li key={a.email}>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(a.email);
                      setSandi(SANDI_DEMO);
                      setGalat(null);
                    }}
                    className="w-full rounded-xl bg-white/10 px-3 py-2.5 text-left transition hover:bg-white/20"
                  >
                    <span className="block text-sm font-semibold">{a.peran}</span>
                    <span className="block truncate text-xs text-slate-300">{a.email}</span>
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </main>
  );
}
