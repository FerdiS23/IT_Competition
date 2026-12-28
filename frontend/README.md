# SiagaGenang: frontend

Tampilan warga dan petugas SiagaGenang, dibuat dengan Next.js 16 (App Router), React 19, TypeScript, dan Tailwind CSS 4.
Penjelasan proyek dan instalasi lengkap ada di [README utama](../README.md).

## Menjalankan

```bash
npm install
npm run dev      # pengembangan, http://localhost:3000
npm run build    # build produksi
npm run start    # menjalankan hasil build
```

Alamat API bawaan adalah `http://localhost:8000/api`. Untuk mengubahnya, isi `NEXT_PUBLIC_API_URL` di `.env.local`.

## Halaman

| Alamat | Isi |
|---|---|
| `/` | Status sekarang, kondisi jalanku, peta, urutan lorong, posko |
| `/peta` | Peta BTN Kodam III: zona lorong, genangan, posko |
| `/lapor` | Lapor genangan atau saluran tersumbat |
| `/jemput`, `/jemput/[kode]` | Minta jemput dan lacak statusnya |
| `/posko`, `/panduan`, `/kontak` | Posko, panduan per status, kontak darurat |
| `/admin` | Login petugas; menu mengikuti peran |

## Susunan kode

- `components/DataPublik.tsx`: mengambil data warga dari API setiap 60 detik dan membagikannya ke semua komponen lewat `useDataPublik()`. Bila server mati, data contoh tampil bersama keterangan "Server belum tersambung".
- `lib/peringatan.ts`: menentukan peringatan untuk satu jalan dari genangan aktif, zona, dan status RW.
- `lib/api.ts` dan `lib/admin.ts`: pemanggil API untuk warga dan petugas (token Bearer), beserta tipe datanya.
- `lib/formulir.ts`: aturan isian dan pengolahan kiriman yang dipakai bersama oleh formulir Lapor dan Jemput.
- `lib/status.ts`: label dan warna status banjir, dipakai halaman warga dan petugas.
- `lib/data.ts`: data contoh dan daftar kontak. Kontak yang nomornya masih memuat huruf "x" tidak ditampilkan.
- `lib/kodam.ts`: garis lorong Kotipa dan sungai dari OpenStreetMap. Garis tepi perumahan adalah perkiraan.
- `components/PetaOSM.tsx`: hanya dimuat di browser karena Leaflet membutuhkan `window`.
- `components/ikon.tsx`: kumpulan ikon dua nada dari Phosphor Icons (MIT), ditambah dua ikon buatan sendiri.
- `components/GambarKetinggian.tsx`: gambar tinggi air terhadap tubuh untuk formulir.
