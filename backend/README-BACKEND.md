# SiagaGenang · Backend (Laravel API)

Isi zip ini **ditambahkan ke proyek Laravel** di `F:\SiagaGenang\backend`
(proyek dibuat dengan `composer create-project laravel/laravel backend`
dan sudah menjalankan `php artisan install:api`).

Bisa dipakai untuk Laravel 12 maupun Laravel 13.

---

## 1. Cara memasang

1. Pastikan langkah instalasi sudah selesai:
   - `composer create-project laravel/laravel backend`
   - `.env` sudah memakai MySQL dengan database `siagagenang`
   - `php artisan install:api` sudah dijalankan
2. Ekstrak zip, lalu **salin folder `app`, `database`, dan `routes`** ke
   `F:\SiagaGenang\backend`. Pilih **Replace** jika ditanya.
   File bawaan yang akan tertimpa: `app/Models/User.php`,
   `database/seeders/DatabaseSeeder.php`, dan `routes/api.php`.
3. Di terminal, dari folder `backend`:
   ```
   php artisan storage:link
   php artisan migrate:fresh --seed
   php artisan serve
   ```
   `migrate:fresh` menghapus semua tabel lalu membuat ulang beserta data simulasi.
   Jalankan perintah yang sama kapan pun ingin mengembalikan data demo ke kondisi awal,
   misalnya sebelum presentasi.

## 2. Cek cepat di browser

| Buka | Hasil yang diharapkan |
|---|---|
| http://localhost:8000/api/ping | `{"status":"ok", ...}` |
| http://localhost:8000/api/ringkasan | Status Siaga, 3 genangan, 4 posko, 38 dievakuasi, peringatan "Kotipa XIV dan Kotipa XVI tergenang" |
| http://localhost:8000/api/posko | 4 posko |
| http://localhost:8000/api/zona-rw | 6 RW beserta statusnya |
| http://localhost:8000/api/jemput/JMP-DEMO2 | Status "Tim menuju lokasi" + riwayatnya |

## 3. Akun demo (password semua: `password`)

| Peran | Email |
|---|---|
| Admin Kelurahan | admin@siagagenang.test |
| Ketua RT 01 / RW 06 | rt01.rw06@siagagenang.test |
| Petugas RW 01 | rw01@siagagenang.test |
| Petugas RW 05 | rw05@siagagenang.test |
| Petugas RW 06 | rw06@siagagenang.test |
| Tim Evakuasi (Karang Taruna) | tim@siagagenang.test |
| Tim Evakuasi RW 06 | tim2@siagagenang.test |
| Pengelola Posko Kantor Kelurahan | posko.kelurahan@siagagenang.test |
| Pengelola Posko Masjid Nurul Ikhlas | posko.nurulikhlas@siagagenang.test |

Ganti password akun-akun ini sebelum website dipublikasikan untuk penjurian, atau
cantumkan akun demo di README repo agar juri bisa mencoba.

## 4. Menguji endpoint yang butuh login

Paling mudah memakai ekstensi **Thunder Client** di VS Code (atau Postman).

1. `POST http://localhost:8000/api/login`
   Body JSON: `{"email": "tim@siagagenang.test", "password": "password"}`
2. Salin nilai `token` dari respons.
3. Untuk request berikutnya, tambahkan header:
   `Authorization: Bearer <token>`
4. Coba `GET http://localhost:8000/api/evakuasi/tugas`

Dengan curl di Command Prompt:
```
curl -X POST http://localhost:8000/api/login -H "Content-Type: application/json" -H "Accept: application/json" -d "{\"email\":\"tim@siagagenang.test\",\"password\":\"password\"}"
curl http://localhost:8000/api/evakuasi/tugas -H "Accept: application/json" -H "Authorization: Bearer TOKEN_DI_SINI"
```

## 5. Daftar endpoint

Semua berawalan `/api`.

### Publik (tanpa login)

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/ringkasan` | Kartu ringkasan + banner peringatan |
| GET | `/zona-rw` | Status tiap RW |
| GET | `/wilayah` | Daftar RW dan RT (untuk pilihan di formulir) |
| GET | `/posko` | Posko + kebutuhan mendesak |
| GET | `/laporan` | Laporan terverifikasi (untuk peta) |
| POST | `/jemput` | Kirim permintaan jemput, membalas `kode` lacak |
| GET | `/jemput/{kode}` | Lacak status penjemputan |
| POST | `/laporan` | Kirim laporan genangan atau saluran |
| POST | `/laporan/{id}/konfirmasi` | Warga lain mengonfirmasi laporan |
| POST | `/login` | Login petugas, membalas `token` |

POST publik dibatasi 10 kiriman per menit, login 5 kali per menit.

**Isi formulir `POST /jemput`:**
`nama_pelapor`*, `no_hp`*, `alamat_patokan`*, `jumlah_orang`*,
`ketinggian_air`* (mata_kaki | lutut | pinggang | dada | atap),
`kondisi[]` (lansia | bayi_balita | ibu_hamil | disabilitas | sakit),
`untuk_orang_lain` (true/false), `lat`, `lng`, `rt_id`, `foto` (gambar, maks 4 MB).

**Isi formulir `POST /laporan`:**
`jenis`* (genangan | saluran), `rt_id`*,
`ketinggian` (wajib untuk genangan), `penyebab`
(luapan_sungai | saluran_tersumbat | sampah | resapan_tertutup | lainnya),
`lat`, `lng`, `deskripsi`, `nama_pelapor`, `no_hp`, `foto`.

### Semua petugas (header `Authorization: Bearer <token>`)

| Metode | Endpoint | Fungsi |
|---|---|---|
| POST | `/logout` | Keluar |
| GET | `/me` | Data akun yang sedang login |
| GET | `/notifikasi` | Notifikasi + jumlah belum dibaca |
| PATCH | `/notifikasi/{id}/baca` | Tandai satu notifikasi dibaca |
| PATCH | `/notifikasi/baca-semua` | Tandai semua dibaca |

### Ketua RT/RW (dan admin)

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/rt/laporan?status=menunggu` | Laporan di wilayahnya |
| PATCH | `/laporan/{id}/verifikasi` | `status`: terverifikasi / ditolak / diteruskan / selesai |
| GET | `/warga-rentan` | Daftar warga rentan di wilayahnya |
| POST | `/warga-rentan` | Tambah data |
| PUT | `/warga-rentan/{id}` | Ubah data |
| PATCH | `/warga-rentan/{id}/cek` | `status`: belum / aman / sudah_mengungsi / butuh_jemput. "butuh_jemput" otomatis membuat permintaan jemput |
| DELETE | `/warga-rentan/{id}` | Hapus data |

### Tim evakuasi (dan admin)

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/evakuasi/tugas` | Permintaan aktif urut skor prioritas + 10 terakhir yang selesai |
| PATCH | `/jemput/{id}/status` | `status`: menuju_lokasi / berhasil_dievakuasi / dibatalkan, `posko_id`, `catatan`. Berhasil dievakuasi otomatis menambah jumlah pengungsi posko |

### Pengelola posko (dan admin)

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/posko-saya` | Posko yang dikelola |
| PATCH | `/posko/{kode}` | `status`, `kapasitas`, `terisi` |
| PUT | `/posko/{kode}/kebutuhan` | `items[]`: `{nama_barang, status}` (dibutuhkan / cukup / berlebih) |

### Admin kelurahan

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/kelurahan/dashboard` | Ringkasan seluruh wilayah + rekap per RW |
| GET | `/kelurahan/users` | Daftar akun petugas |
| POST | `/kelurahan/users` | Buat akun petugas |
| DELETE | `/kelurahan/users/{id}` | Hapus akun |
| GET | `/kelurahan/kejadian-banjir` | Riwayat kejadian banjir |
| POST | `/kelurahan/kejadian-banjir` | Catat kejadian baru (dengan `penyebab[]`) |

## 6. Logika otomatis yang perlu dipahami tim (bahan tanya jawab juri)

1. **Status satu laporan** genangan yang sudah diverifikasi (`Siaga::statusGenangan`):
   Waspada = area Zona 1 tergenang semata kaki; Siaga = air selutut, atau area di luar Zona 1
   mulai tergenang; Awas = air sepinggang atau lebih di area mana pun.
2. **Status RW** = status tertinggi dari laporan aktif di RW itu. Tanpa laporan aktif = Normal.
   Dihitung langsung dari tabel `laporan`, tidak disimpan.
3. **Peringatan** dikirim ke ketua RT/RW setempat, semua tim evakuasi, dan admin
   setiap kali verifikasi laporan membuat status RW **naik**.
4. **Skor prioritas jemput** = zona area (6 / 3 / 0) + 3 × jumlah kategori rentan + 5 (jika air sedada/hampir atap)
   + jumlah orang + 1 untuk setiap 15 menit menunggu.
5. **Cek warga rentan "butuh jemput"** langsung membuat permintaan jemput, tanpa input ulang.
6. **Evakuasi berhasil** ke posko tertentu otomatis menambah angka `terisi` posko,
   dan status posko berubah menjadi hampir penuh (≥ 90%) atau penuh (100%).
7. Laporan genangan otomatis **kedaluwarsa 6 jam** jika tidak dikonfirmasi ulang.
   Data simulasi dibuat tanpa kedaluwarsa agar tetap tampil selama penjurian.

## 7. Untuk menyambungkan frontend (Next.js)

- Tambahkan di `frontend/.env.local`: `NEXT_PUBLIC_API_URL=http://localhost:8000/api`
- Setiap request kirim header `Accept: application/json`.
- Request petugas kirim juga `Authorization: Bearer <token>` (token dari `/login`).
- Nama kolom data publik sudah disamakan dengan tipe di `frontend/lib/data.ts`
  (`tinggiMeter`, `kapasitas`, `terisi`, dan seterusnya). Perbedaannya:
  `ringkasan.dievakuasi` (sebelumnya `dievakuasiHariIni`) dan `posko.jarak`
  bernilai `null` karena dihitung di frontend dari lokasi pengguna.
- Upload foto memakai `FormData` (multipart), bukan JSON.

## 8. Jika ada error

| Pesan | Solusi |
|---|---|
| `Class "Laravel\Sanctum\HasApiTokens" not found` | Jalankan `php artisan install:api` |
| `SQLSTATE[HY000] [1049] Unknown database` | Buat database `siagagenang` di HeidiSQL |
| `SQLSTATE[HY000] [2002]` | MySQL belum jalan. Klik Start All di Laragon |
| `Route [login] not defined` | Kirim header `Accept: application/json` pada request |
| Foto tidak tampil | Jalankan `php artisan storage:link` |
| Error lain saat `migrate:fresh --seed` | Kirim pesan error lengkapnya untuk diperbaiki |
