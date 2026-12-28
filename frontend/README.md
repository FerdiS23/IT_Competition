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
- `lib/simpanan.ts`: simpanan di HP warga (jalan pilihan, laporan yang dikirim, data terakhir).
- `components/PemantauJalan.tsx`: mengirim notifikasi saat kondisi jalan pilihan memburuk, selama situs masih terbuka.
- `public/sw.js` dan `app/manifest.ts`: situs bisa dipasang di layar utama dan halaman warga tetap terbuka tanpa internet. Hanya aktif pada `npm run start`, bukan `npm run dev`.
- `lib/data.ts`: data contoh dan daftar kontak. Kontak yang nomornya masih memuat huruf "x" tidak ditampilkan.
- `lib/kodam.ts`: garis luar kawasan dan titik tengah Perumahan Buka Mata (keduanya perkiraan), serta garis lorong Kotipa dan sungai dari OpenStreetMap.
- `lib/foto.ts`: memperkecil foto di HP sebelum dikirim.
- `components/UkuranHuruf.tsx`: pilihan huruf biasa, besar, dan sangat besar.
- `components/PetaOSM.tsx`: hanya dimuat di browser karena Leaflet membutuhkan `window`.
- `components/ikon.tsx`: kumpulan ikon dua nada dari Phosphor Icons (MIT), ditambah dua ikon buatan sendiri.
- `components/GambarKetinggian.tsx`: gambar tinggi air terhadap tubuh untuk formulir.
