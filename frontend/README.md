# SiagaGenang · Frontend (Next.js)

Sistem siaga banjir berbasis RT/RW untuk peringatan dini dan evakuasi warga rentan.
Studi kasus: Kelurahan Katimbang, Kecamatan Biringkanaya, Kota Makassar.

Versi ini berisi **1 halaman: Beranda publik** (bisa dibuka tanpa login).

## Teknologi

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Ikon: lucide-react
- Font: Plus Jakarta Sans (paket @fontsource, tidak butuh internet saat build)

## Cara menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Build produksi:

```bash
npm run build
npm run start
```

## Struktur folder

```
app/
  layout.tsx          Font, metadata, bahasa halaman
  page.tsx            Susunan halaman Beranda
  globals.css         Warna tema, latar gradasi, animasi peta
components/
  Sidebar.tsx         Menu samping (laptop)
  MobileHeader.tsx    Header atas (HP)
  MobileNav.tsx       Menu bawah + tombol Jemput (HP)
  TopBar.tsx          Sapaan + tombol Minta Jemput Evakuasi
  AlertBanner.tsx     Peringatan status sungai
  StatCards.tsx       4 kartu ringkasan
  PosPantauCard.tsx   Daftar pos pantau sungai (dengan tab filter)
  PetaRingkas.tsx     Peta skematik per RW (lapisan bisa diaktifkan/dimatikan)
  Capabilities.tsx    4 fitur utama
  PoskoTable.tsx      Tabel posko (laptop) / kartu posko (HP)
  JemputCard.tsx      Ajakan minta jemput evakuasi
  KontakCard.tsx      Kontak penting
  PanduanSiaga.tsx    Panduan per status (Normal, Waspada, Siaga, Awas)
  StatusBadge.tsx     Label status berwarna
lib/
  data.ts             DATA SIMULASI (diganti API Laravel nanti)
  status.ts           Konfigurasi warna dan label status
```

## Sebelum dipublikasikan

1. **Ganti nomor kontak** BPBD Kota Makassar dan Kantor Kelurahan Katimbang di `lib/data.ts`
   dengan nomor resmi yang sudah diverifikasi. Nomor yang ada sekarang hanya contoh.
2. Semua angka di `lib/data.ts` adalah **data simulasi**. Label "Data simulasi" di footer
   jangan dihapus selama data belum berasal dari API.

## Menyambungkan ke API Laravel (tahap berikutnya)

1. Buat file `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```
2. Ganti import data simulasi di setiap komponen dengan data dari API, misalnya
   `GET /pos-pantau`, `GET /posko`, `GET /ringkasan`, `GET /zona-rw`.
3. Bentuk JSON dari API disamakan dengan tipe data di `lib/data.ts`
   (`PosPantau`, `Posko`, `ZonaRW`, `Kontak`) supaya komponen tidak perlu diubah.

## Halaman berikutnya

- Formulir Minta Jemput Evakuasi + halaman status penjemputan
- Formulir Lapor Genangan
- Peta Banjir lengkap (Leaflet + OpenStreetMap)
- Login petugas dan dashboard RT/RW, tim evakuasi, posko, kelurahan
