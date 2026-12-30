<img src="frontend/public/logo-ikon.png" alt="Logo SiagaGenang" width="110">

# SiagaGenang

**Pemberdayaan RT/RW melalui sistem siaga banjir berbasis web untuk peringatan dini dan evakuasi warga rentan.**
Studi kasus: perumahan BTN Kodam III (Kelurahan Katimbang) dan Perumahan Buka Mata (Kelurahan Paccerakkang), Kecamatan Biringkanaya, Kota Makassar.

> Siaga dari RT, selamat bersama.

Karya untuk IT Competition 2026, cabang Web Development, tema *Empowering Innovation Through Technology*.

| | |
|---|---|
| Situs | https://siagagenang.sovereigns.my.id |
| Panel petugas | https://siagagenang.sovereigns.my.id/admin |
| Akun percobaan | Email `admin@siagagenang.test`, kata sandi `siaga-ad14a027` ([akun peran lain](#akun-demo)) |
| Tim | Harapan Masih Ada, Politeknik Negeri Ujung Pandang |
| Anggota | Ferdi Seswanto, Qanita Khairunnisa, Muh Althaf Andriansyah |

![Beranda SiagaGenang dengan status Siaga](docs/gambar/beranda.jpg)

## Daftar isi

1. [Masalah](#masalah)
2. [Solusi](#solusi)
3. [Tampilan](#tampilan)
4. [Fitur menurut pengguna](#fitur-menurut-pengguna)
5. [Cara kerja](#cara-kerja)
6. [Teknologi dan struktur](#teknologi-dan-struktur)
7. [Instalasi lokal](#instalasi-lokal)
8. [Pemasangan di server](#pemasangan-di-server)
9. [Akun demo](#akun-demo)
10. [Skenario uji untuk juri](#skenario-uji-untuk-juri)
11. [Pengujian](#pengujian)
12. [Batasan dan pengembangan](#batasan-dan-pengembangan)
13. [Sumber dan lisensi](#sumber-dan-lisensi)

## Masalah

Katimbang kebanjiran berulang. Pada Januari 2026, 356 jiwa dari 97 keluarga mengungsi [1]. Sebulan kemudian, tim SAR melaporkan air di bagian dalam BTN Kodam III mencapai leher orang dewasa [2].

Perumahan Buka Mata di sebelahnya, yang di berita ditulis Bukka Mata, terendam 25 sampai 45 cm di RT 03 sampai 05 RW 04 Paccerakkang pada 25 Februari 2026 [4].

Air tidak datang serentak. Pada pagi yang sama, kedalaman air antarlorong Kotipa berbeda, dari 10 sampai 30 cm [3]. Ada lorong yang selalu kena duluan, tetapi urutan itu hanya ada di ingatan warga. Akibatnya:

- warga di lorong berikutnya tidak tahu bahwa air sedang menuju mereka;
- lansia, bayi, ibu hamil, dan penyandang disabilitas tidak didahulukan secara terukur;
- laporan tersebar di grup percakapan dan sulit diperiksa kebenarannya.

## Solusi

SiagaGenang mengubah pengalaman warga menjadi data yang bisa dipakai RT/RW.

1. **Warga melapor** genangan di lorongnya, lengkap dengan foto dan cerita kondisi.
2. **RT/RW memverifikasi.** Laporan tanpa verifikasi tidak pernah mengubah status.
3. **Satu lorong memperingatkan lorong berikutnya.** Warga yang memilih jalannya melihat peringatan khusus jalan itu.
4. **Warga dijemput menurut prioritas**, bukan menurut siapa yang paling dulu mengirim.
5. **Pola dipelajari dari laporan.** Setelah cukup kejadian, sistem mengusulkan lorong mana yang kena duluan. Admin yang memutuskan.

## Tampilan

Data di semua gambar adalah simulasi.

### Halaman warga

| Peringatan untuk jalan sendiri | Peta banjir |
|---|---|
| ![Peringatan khusus Jl. Kotipa XIII](docs/gambar/jalan.jpg) | ![Peta zona lorong, genangan, dan posko](docs/gambar/peta.jpg) |
| Kotipa XIII belum tergenang, tetapi warganya sudah diminta bersiap | Zona lorong, titik genangan terverifikasi, sungai, dan posko |

| Status naik menjadi Awas | Posko pengungsian |
|---|---|
| ![Beranda dengan status Awas](docs/gambar/awas.jpg) | ![Daftar posko dan sisa tempat](docs/gambar/posko.jpg) |
| Setelah laporan air sepinggang diverifikasi RT | Sisa tempat, kebutuhan, dan petunjuk arah |

Di HP:

| Lapor genangan | Laporanku | Minta jemput | Lacak jemput | Tanpa internet |
|---|---|---|---|---|
| ![Formulir lapor genangan](docs/gambar/lapor.jpg) | ![Hasil pemeriksaan laporan](docs/gambar/laporanku.jpg) | ![Formulir minta jemput](docs/gambar/jemput.jpg) | ![Status penjemputan](docs/gambar/lacak.jpg) | ![Halaman saat internet mati](docs/gambar/offline.jpg) |

### Panel petugas

| Verifikasi laporan (Ketua RT) | Tugas evakuasi (tim) |
|---|---|
| ![Laporan warga yang menunggu verifikasi](docs/gambar/verifikasi.jpg) | ![Daftar jemput urut prioritas](docs/gambar/tugas.jpg) |

| Warga rentan (Ketua RT) | Zona genang (admin kelurahan) |
|---|---|
| ![Data warga rentan](docs/gambar/rentan.jpg) | ![Usulan zona dari laporan warga](docs/gambar/zona.jpg) |

| Rekap kejadian (admin kelurahan) |
|---|
| ![Rekap kejadian dan penyebab banjir](docs/gambar/rekap.jpg) |

## Fitur menurut pengguna

| Pengguna | Yang bisa dilakukan |
|---|---|
| Warga (tanpa login) | Cek kondisi jalan sendiri, bagikan peringatan ke WhatsApp, lapor genangan atau saluran tersumbat, pantau hasil pemeriksaan laporannya, konfirmasi laporan warga lain, minta jemput dan lacak statusnya, cari posko, baca panduan. Bisa menyalakan notifikasi untuk jalannya, dan halaman tetap terbuka saat internet mati |
| Ketua RT/RW | Verifikasi atau tolak laporan di wilayahnya, kelola dan cek warga rentan |
| Tim evakuasi | Daftar penjemputan urut prioritas, ubah status, tentukan posko tujuan |
| Pengelola posko | Perbarui jumlah pengungsi, kapasitas, dan kebutuhan |
| Admin kelurahan | Dashboard, kelola posko, zona genang, usulan hasil analisis, rekap kejadian, akun petugas |

Halaman petugas berada di alamat `/admin` dan sengaja tidak ditautkan dari halaman warga.

## Cara kerja

```mermaid
flowchart LR
  A[Warga lapor + foto] --> B{RT/RW memverifikasi}
  B -- ditolak --> C[Alasan dicatat]
  B -- diterima --> D[Status RW dihitung ulang]
  D --> E[Peringatan ke lorong berikutnya, RT/RW, dan tim]
  B -- diterima --> F[Analisis urutan lorong]
  F --> G[Admin menerapkan zona]
  G --> H[Prioritas jemput]
  E --> H
```

### Status banjir

Dihitung langsung dari laporan terverifikasi yang masih aktif. Status RW mengikuti laporan tertinggi di RW itu.

| Status | Kapan berlaku |
|---|---|
| Normal | Belum ada genangan terverifikasi |
| Waspada | Lorong yang kena duluan (Zona 1) tergenang semata kaki |
| Siaga | Air selutut, atau lorong di luar Zona 1 mulai tergenang |
| Awas | Air sepinggang atau lebih di lorong mana pun |

Laporan kedaluwarsa setelah 6 jam, kecuali ada warga yang mengonfirmasi bahwa lorongnya masih tergenang.

### Prioritas jemput

| Faktor | Skor |
|---|---|
| Zona 1 / 2 / 3 | +6 / +3 / 0 |
| Setiap kondisi rentan (lansia, bayi/balita, ibu hamil, disabilitas, sakit) | +3 |
| Air sedada atau hampir atap | +5 |
| Setiap orang | +1 |
| Setiap 15 menit menunggu | +1 |

Lorong yang tidak diketahui dihitung sebagai Zona 2, supaya warganya tidak tertinggal.

### Analisis zona genang

Analisis memakai **waktu laporan pertama** di tiap kejadian banjir, bukan jumlah laporan, karena lorong yang ramai melapor belum tentu terendam lebih dulu.

- Jeda lebih dari 24 jam dianggap kejadian banjir baru.
- Lorong disebut "kena duluan" bila terlapor paling lambat 60 menit setelah laporan pertama.
- Usulan baru muncul setelah 3 kejadian: Zona 1 bila kena duluan di minimal 60% kejadian, Zona 2 bila tergenang di minimal 50% kejadian, selain itu Zona 3.

Ini analisis pola berbasis aturan yang bisa dijelaskan, bukan model kecerdasan buatan.

## Teknologi dan struktur

```mermaid
flowchart LR
  W[Browser warga dan petugas] --> N[Next.js 16<br/>React 19, TypeScript, Tailwind 4]
  N -- REST JSON --> L[Laravel 13<br/>Sanctum, pembatasan peran]
  L --> M[(MySQL)]
  L --> S[Penyimpanan foto]
  N --> O[Leaflet + OpenStreetMap]
```

```
frontend/              Tampilan warga dan petugas (Next.js)
  app/                 Halaman, satu folder per alamat
  components/          Komponen warga; components/admin untuk petugas
  lib/                 Penghubung API, tipe data, aturan peringatan, garis peta
backend/               API (Laravel)
  app/Http/Controllers/Api/   Endpoint
  app/Services/PeringatanService.php   Status tiap RW dan peringatan dini
  app/Services/EvakuasiService.php     Skor prioritas, jemput, dan warga rentan
  app/Services/NotifikasiService.php   Notifikasi ke panel petugas
  app/Support/Siaga.php           Konstanta dan aturan status
  app/Support/AnalisisGenang.php  Analisis urutan lorong
  database/migrations, seeders    Struktur tabel dan data demo
  database/siagagenang.sql        Salinan database siap impor
  tests/                          Pengujian otomatis
deploy/pasang.sh       Skrip pemasangan di server
docs/gambar/           Gambar untuk README ini
```

Tabel utama: `users`, `rws`, `rts`, `area_genang`, `laporan`, `permintaan_jemput`, `riwayat_status_jemput`, `warga_rentan`, `posko`, `kebutuhan_posko`, `kejadian_banjir`, `notifikasi`.

Daftar endpoint ada di [backend/README.md](backend/README.md).

## Instalasi lokal

**Kebutuhan:** PHP 8.3 atau lebih baru, Composer, MySQL, dan Node.js 20.9 atau lebih baru. Di Windows, [Laragon](https://laragon.org) menyediakan PHP dan MySQL.

### 1. Unduh kode

```bash
git clone https://github.com/FerdiS23/IT_Competition.git
cd IT_Competition
```

### 2. Backend

Buat database kosong bernama `siagagenang`, lalu:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Di Command Prompt Windows, ganti `cp` dengan `copy`. Setelah itu, ubah bagian database di `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=siagagenang
DB_USERNAME=root
DB_PASSWORD=
```

Buat tabel beserta data demo, lalu jalankan server:

```bash
php artisan storage:link
php artisan migrate --seed
php artisan serve
```

Berhasil bila http://localhost:8000/api/ping menampilkan `"status":"ok"`.

Sebagai pengganti `php artisan migrate --seed`, `backend/database/siagagenang.sql` bisa diimpor lewat HeidiSQL atau phpMyAdmin.

### 3. Frontend

Buka terminal kedua dari folder utama:

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:3000. Bila backend tidak berada di `localhost:8000`, buat `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://alamat-backend/api
```

### Bila ada kendala

| Gejala | Penyebab dan solusi |
|---|---|
| "Server belum tersambung" di halaman warga | Backend belum berjalan. Jalankan `php artisan serve` |
| `Unknown database 'siagagenang'` | Database belum dibuat |
| Foto laporan tidak tampil | Jalankan `php artisan storage:link` |
| Data demo ingin dikembalikan | `php artisan migrate:fresh --seed` (menghapus semua data) |

## Pemasangan di server

Skrip `deploy/pasang.sh` memasang aplikasi di VPS Ubuntu yang sudah memiliki Nginx, PHP-FPM 8.3 atau lebih baru, dan MariaDB/MySQL. Aman untuk server yang dipakai bersama, karena Node.js, pool PHP, database, dan layanannya terpisah.

```bash
sudo mkdir -p /var/www/siagagenang && sudo chown $USER /var/www/siagagenang
git clone https://github.com/FerdiS23/IT_Competition.git /var/www/siagagenang
cd /var/www/siagagenang
sudo bash deploy/pasang.sh alamat.domain.id
sudo certbot --nginx -d alamat.domain.id --redirect
```

Satu domain melayani semuanya: `/api` dan `/storage` oleh Laravel, sisanya oleh Next.js. HTTPS wajib supaya lokasi GPS, notifikasi, dan mode tanpa internet berfungsi. Saat pemasangan pertama, sandi akun demo diganti dengan sandi acak yang tersimpan di `/root/siagagenang-akun.txt`.

Untuk memperbarui, jalankan `git pull` lalu ulangi `sudo bash deploy/pasang.sh alamat.domain.id`. Data yang ada tidak dihapus.

## Akun demo

Untuk mencoba semua menu petugas, masuk sebagai **admin kelurahan**: `admin@siagagenang.test` dengan kata sandi `siaga-ad14a027`. Akun peran lain memakai kata sandi yang sama.

| Tempat | Alamat masuk | Kata sandi semua akun |
|---|---|---|
| Situs online | https://siagagenang.sovereigns.my.id/admin | `siaga-ad14a027` |
| Instalasi lokal | http://localhost:3000/admin | `password` |

| Peran | Email |
|---|---|
| Admin kelurahan | `admin@siagagenang.test` |
| Ketua RT 01 / RW 06 | `rt01.rw06@siagagenang.test` |
| Ketua RW 06 | `rw06@siagagenang.test` |
| Ketua RW 05 | `rw05@siagagenang.test` |
| Ketua RW 01 | `rw01@siagagenang.test` |
| Ketua RW 04 Paccerakkang (Buka Mata) | `rw04.paccerakkang@siagagenang.test` |
| Tim evakuasi | `tim@siagagenang.test`, `tim2@siagagenang.test` |
| Pengelola posko | `posko.nurulikhlas@siagagenang.test`, `posko.kelurahan@siagagenang.test` |

Akun ini hanya untuk penilaian. Mohon tidak mengubah kata sandi atau menghapus data, karena situsnya dipakai bersama. Kode lacak contoh: `JMP-DEMO1`, `JMP-DEMO2`, `JMP-DEMO3`.

## Skenario uji untuk juri

Bisa dicoba langsung di situs online atau di instalasi lokal.

1. Buka beranda. Status **Siaga** karena Kotipa XIV dan XVI tergenang selutut.
2. Pilih **Jl. Kotipa XIII** di "Bagaimana kondisi jalanku?". Peringatan bersiap muncul walaupun lorong itu belum tergenang.
3. Buka **Lapor Genangan**, pilih Jl. Kotipa XII, air **sepinggang**, lampirkan foto, pilih RW 06 dan RT 01, lalu kirim.
4. Di `/admin`, masuk sebagai Ketua RT 01 / RW 06 dan verifikasi laporan itu di **Laporan Warga**.
5. Muat ulang beranda. Status naik menjadi **Awas**, dan di halaman Lapor Genangan bagian **Laporanku** berubah menjadi terverifikasi.
6. Masuk sebagai admin kelurahan, buka **Zona Genang** untuk melihat usulan hasil analisis.
7. Untuk mode tanpa internet, buka beranda situs online di HP, muat ulang sekali, nyalakan mode pesawat, lalu muat ulang lagi. Halaman tetap tampil dengan data terakhir. Di lokal, jalankan dulu `npm run build` dan `npm run start`.
8. Setelah selesai, buka **Laporan Warga**, tab **Terverifikasi**, lalu tekan **Tandai selesai** pada laporan percobaan supaya status kembali seperti semula.

## Pengujian

```bash
cd backend
php artisan test
```

- `tests/Unit`: aturan status banjir dan analisis zona genang.
- `tests/Feature`: laporan wajib berfoto, verifikasi menaikkan status, pembatasan peran dan wilayah, kerahasiaan data pelapor, konfirmasi warga, urutan prioritas jemput, evakuasi sampai posko, dan data awal. Memakai SQLite di memori, jadi ekstensi PHP `pdo_sqlite` harus aktif. Database MySQL tidak tersentuh.

## Batasan dan pengembangan

- **Data adalah simulasi.** Laporan, warga, kapasitas posko, dan riwayat banjir di dalam aplikasi bukan data nyata.
- **Urutan lorong** selain Jl. Kotipa XIV masih sementara dan perlu dipastikan bersama Ketua RT/RW. Perumahan Buka Mata masih satu area, belum dirinci per lorong.
- **Batas di peta** adalah garis luar yang ditentukan tim dan perkiraan, bukan batas resmi.
- **Peringatan dimulai dari laporan pertama.** Sistem belum menerima data curah hujan atau tinggi sungai.
- **Notifikasi warga** tampil selama situs masih terbuka di HP, termasuk di latar belakang. Bila situs ditutup, peringatan belum bisa terkirim.
- **Notifikasi petugas** baru tampil di dalam aplikasi, belum dikirim ke WhatsApp atau SMS.

Rencana berikutnya: data peringatan cuaca BMKG, notifikasi WhatsApp untuk petugas dan warga, dan penerapan ke kelurahan lain dengan mengganti data wilayah.

## Sumber dan lisensi

1. [detikSulsel, 13 Januari 2026](https://www.detik.com/sulsel/makassar/d-8304481/kapan-berakhir-derita-korban-banjir-kronis-di-katimbang-makassar)
2. [detikSulsel, 25 Februari 2026](https://www.detik.com/sulsel/makassar/d-8372089/100-warga-btn-kodam-iii-makassar-terpaksa-mengungsi-akibat-banjir)
3. [KabarMakassar, 24 Februari 2026](https://www.kabarmakassar.com/news/banjir-di-katimbang-akses-jalan-ke-kodam-iii-tidak-bisa-dilalui)
4. [Rakyat Sulsel, 25 Februari 2026](https://rakyatsulsel.fajar.co.id/2026/02/25/dua-kelurahan-di-biringkanaya-terdampak-banjir-parah-ratusan-warga-harus-mengungsi/)

Peta dan garis jalan © kontributor [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). Komponen pihak ketiga: Laravel dan Next.js (MIT), Leaflet (BSD-2-Clause), React Leaflet (Hippocratic-2.1), Phosphor Icons (MIT), Plus Jakarta Sans (SIL OFL).
