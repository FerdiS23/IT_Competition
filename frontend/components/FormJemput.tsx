"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LifeBuoy, LoaderCircle, Minus, Plus, Send, TriangleAlert } from "lucide-react";
import LokasiField from "./LokasiField";
import PilihJalan from "./PilihJalan";
import { Bagian, PesanGalat, PilihKetinggian, UnggahFoto, kelasInput } from "./FormBagian";
import { useWilayah } from "./useWilayah";
import { useAreaGenang } from "./useAreaGenang";
import { api, ApiError, KETINGGIAN, KONDISI, type JemputTerkirim } from "@/lib/api";
import type { Koordinat } from "@/lib/peta";

type Galat = Partial<Record<"nama" | "hp" | "alamat" | "jumlah" | "ketinggian" | "foto", string>>;

export default function FormJemput() {
  const router = useRouter();
  const { wilayah, gagal: wilayahGagal } = useWilayah();

  const [posisi, setPosisi] = useState<Koordinat | null>(null);
  const [alamat, setAlamat] = useState("");
  const [rwId, setRwId] = useState("");
  const [rtId, setRtId] = useState("");
  const { area } = useAreaGenang();
  const [areaId, setAreaId] = useState("");
  const [untukOrangLain, setUntukOrangLain] = useState(false);
  const [jumlah, setJumlah] = useState(1);
  const [kondisi, setKondisi] = useState<string[]>([]);
  const [ketinggian, setKetinggian] = useState("");
  const [nama, setNama] = useState("");
  const [hp, setHp] = useState("");
  const [foto, setFoto] = useState<File | null>(null);

  const [galat, setGalat] = useState<Galat>({});
  const [pesanKirim, setPesanKirim] = useState<string | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const [dicoba, setDicoba] = useState(false);

  const daftarRt = wilayah.find((w) => String(w.id) === rwId)?.rt ?? [];

  const ubahKondisi = (id: string) =>
    setKondisi((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id]));

  const periksa = (): Galat => {
    const g: Galat = {};
    if (!alamat.trim()) g.alamat = "Tulis alamat atau patokan rumah.";
    if (jumlah < 1 || jumlah > 50) g.jumlah = "Jumlah orang antara 1 sampai 50.";
    if (!ketinggian) g.ketinggian = "Pilih perkiraan ketinggian air.";
    if (!nama.trim()) g.nama = "Tulis nama pelapor.";
    if (!/^[0-9+\-\s]{8,20}$/.test(hp.trim())) g.hp = "Tulis nomor HP yang aktif (minimal 8 angka).";
    if (foto && foto.size > 4 * 1024 * 1024) g.foto = "Ukuran foto maksimal 4 MB.";
    return g;
  };

  // Setelah tombol kirim pernah ditekan, pesan error diperbarui setiap isian berubah
  useEffect(() => {
    if (!dicoba) return;
    const g = periksa();
    setGalat(g);
    if (Object.keys(g).length === 0) setPesanKirim(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alamat, jumlah, ketinggian, nama, hp, foto]);

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setDicoba(true);
    setPesanKirim(null);
    const g = periksa();
    setGalat(g);
    if (Object.keys(g).length > 0) {
      setPesanKirim("Masih ada isian yang perlu dilengkapi.");
      return;
    }

    const data = new FormData();
    data.append("nama_pelapor", nama.trim());
    data.append("no_hp", hp.trim());
    data.append("untuk_orang_lain", untukOrangLain ? "1" : "0");
    data.append("alamat_patokan", alamat.trim());
    data.append("jumlah_orang", String(jumlah));
    data.append("ketinggian_air", ketinggian);
    kondisi.forEach((k) => data.append("kondisi[]", k));
    if (posisi) {
      data.append("lat", String(posisi[0]));
      data.append("lng", String(posisi[1]));
    }
    if (rtId) data.append("rt_id", rtId);
    if (areaId) data.append("area_id", areaId);
    if (foto) data.append("foto", foto);

    setMengirim(true);
    try {
      const hasil = await api<JemputTerkirim>("/jemput", { method: "POST", body: data });
      router.push(`/jemput/${hasil.kode}?baru=1`);
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        // Tampilkan pesan dari Laravel di bawah isian yang bersangkutan
        const peta: Record<string, keyof Galat> = {
          nama_pelapor: "nama",
          no_hp: "hp",
          alamat_patokan: "alamat",
          jumlah_orang: "jumlah",
          ketinggian_air: "ketinggian",
          foto: "foto",
        };
        const dariServer: Galat = {};
        for (const [kunci, pesan] of Object.entries(err.errors)) {
          if (peta[kunci]) dariServer[peta[kunci]] = pesan[0];
        }
        setGalat(dariServer);
      }
      setPesanKirim(err instanceof ApiError ? err.message : "Terjadi kesalahan. Coba lagi.");
      setMengirim(false);
    }
  };

  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <Bagian nomor={1} judul="Di mana lokasinya?">
        <LokasiField posisi={posisi} onChange={setPosisi} />

        <label htmlFor="alamat" className="mt-4 block text-sm font-semibold text-slate-800">
          Alamat atau patokan <span className="text-red-600">*</span>
        </label>
        <textarea
          id="alamat"
          rows={2}
          value={alamat}
          onChange={(e) => setAlamat(e.target.value)}
          placeholder="Contoh: rumah cat hijau di belakang masjid, Lorong 2"
          aria-describedby="galat-alamat"
          className={`${kelasInput} mt-1.5`}
        />
        <PesanGalat id="galat-alamat" pesan={galat.alamat} />

        {area.length > 0 && (
          <div className="mt-3">
            <label htmlFor="area" className="block text-sm font-semibold text-slate-800">
              Nama jalan <span className="font-normal text-slate-500">(tidak wajib)</span>
            </label>
            <div className="mt-1.5">
              <PilihJalan id="area" daftar={area} terpilih={area.find((a) => String(a.id) === areaId) ?? null} onChange={(a) => setAreaId(a ? String(a.id) : "")} placeholder="Pilih jalan tempat penjemputan" judul="Pilih jalan tempat penjemputan" catatanKaki="Tidak ada di daftar? Lewati saja." />
            </div>
          </div>
        )}

        {!wilayahGagal && wilayah.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rw" className="block text-sm font-semibold text-slate-800">RW</label>
              <select id="rw" value={rwId} onChange={(e) => { setRwId(e.target.value); setRtId(""); }} className={`${kelasInput} mt-1.5`}>
                <option value="">Pilih RW</option>
                {wilayah.map((w) => (
                  <option key={w.id} value={w.id}>{w.nama}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="rt" className="block text-sm font-semibold text-slate-800">RT</label>
              <select id="rt" value={rtId} onChange={(e) => setRtId(e.target.value)} disabled={!rwId} className={`${kelasInput} mt-1.5 disabled:bg-slate-50`}>
                <option value="">Pilih RT</option>
                {daftarRt.map((r) => (
                  <option key={r.id} value={r.id}>{r.nama}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Bagian>

      <Bagian nomor={2} judul="Siapa yang perlu dijemput?">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Untuk siapa permintaan ini">
          {[
            { nilai: false, label: "Saya sendiri" },
            { nilai: true, label: "Orang lain" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={untukOrangLain === o.nilai}
              onClick={() => setUntukOrangLain(o.nilai)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                untukOrangLain === o.nilai
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {untukOrangLain && (
          <p className="mt-2 text-xs text-slate-500">
            Isi data kontakmu di bagian 4. Tim akan menghubungimu untuk memastikan kondisi orang yang perlu dijemput.
          </p>
        )}

        <p className="mt-5 text-sm font-semibold text-slate-800">Jumlah orang yang terjebak <span className="text-red-600">*</span></p>
        <div className="mt-1.5 flex items-center gap-3">
          <button type="button" onClick={() => setJumlah((j) => Math.max(1, j - 1))} aria-label="Kurangi jumlah orang" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[3ch] text-center text-2xl font-extrabold text-slate-900" aria-live="polite">{jumlah}</span>
          <button type="button" onClick={() => setJumlah((j) => Math.min(50, j + 1))} aria-label="Tambah jumlah orang" className="grid h-11 w-11 place-items-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50">
            <Plus className="h-4 w-4" />
          </button>
          <span className="text-sm text-slate-500">orang</span>
        </div>
        <PesanGalat id="galat-jumlah" pesan={galat.jumlah} />

        <p className="mt-4 text-sm font-semibold text-slate-800">Ada kondisi khusus? <span className="font-normal text-slate-500">(boleh lebih dari satu)</span></p>
        <div className="mt-2 flex flex-wrap gap-2">
          {KONDISI.map((k) => {
            const dipilih = kondisi.includes(k.id);
            return (
              <button
                key={k.id}
                type="button"
                aria-pressed={dipilih}
                onClick={() => ubahKondisi(k.id)}
                className={`rounded-full border px-3.5 py-2 text-sm font-semibold transition ${
                  dipilih ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {k.label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">Kondisi khusus membuat permintaanmu diprioritaskan oleh tim evakuasi.</p>
      </Bagian>

      <Bagian nomor={3} judul="Setinggi apa airnya?">
        <PilihKetinggian pilihan={KETINGGIAN} nilai={ketinggian} onChange={setKetinggian} idGalat="galat-ketinggian" />
        <PesanGalat id="galat-ketinggian" pesan={galat.ketinggian} />
      </Bagian>

      <Bagian nomor={4} judul="Kontak yang bisa dihubungi">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nama" className="block text-sm font-semibold text-slate-800">
              Nama pelapor <span className="text-red-600">*</span>
            </label>
            <input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" aria-describedby="galat-nama" className={`${kelasInput} mt-1.5`} />
            <PesanGalat id="galat-nama" pesan={galat.nama} />
          </div>
          <div>
            <label htmlFor="hp" className="block text-sm font-semibold text-slate-800">
              Nomor HP <span className="text-red-600">*</span>
            </label>
            <input id="hp" type="tel" inputMode="tel" value={hp} onChange={(e) => setHp(e.target.value)} autoComplete="tel" placeholder="08xxxxxxxxxx" aria-describedby="galat-hp" className={`${kelasInput} mt-1.5`} />
            <PesanGalat id="galat-hp" pesan={galat.hp} />
          </div>
        </div>

        <label htmlFor="foto" className="mt-2 block text-sm font-semibold text-slate-800">
          Foto kondisi <span className="font-normal text-slate-500">(tidak wajib)</span>
        </label>
        <UnggahFoto foto={foto} onChange={setFoto} idGalat="galat-foto" />
        <PesanGalat id="galat-foto" pesan={galat.foto} />

        <p className="mt-2 text-xs text-slate-500">Nomor HP hanya dilihat oleh tim evakuasi, Ketua RT/RW, dan kelurahan.</p>
      </Bagian>

      {pesanKirim && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {pesanKirim}
        </div>
      )}

      <button
        type="submit"
        disabled={mengirim}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-4 text-lg font-bold text-white transition hover:bg-brand-600 disabled:opacity-70"
      >
        {mengirim ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LifeBuoy className="h-5 w-5" />}
        {mengirim ? "Mengirim permintaan..." : "Kirim Permintaan Jemput"}
        {!mengirim && <Send className="h-4 w-4" />}
      </button>
    </form>
  );
}
