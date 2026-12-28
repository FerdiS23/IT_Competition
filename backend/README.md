# SiagaGenang: backend

REST API SiagaGenang, dibuat dengan Laravel 13, Sanctum, dan MySQL.
Penjelasan proyek dan instalasi lengkap ada di [README utama](../README.md).

## 1. Menjalankan

Setelah `composer install`, `.env`, dan database `siagagenang` siap:

```bash
php artisan storage:link
php artisan migrate --seed
php artisan serve
```

`php artisan migrate:fresh --seed` menghapus semua tabel, lalu mengembalikan data demo ke kondisi awal.

## 2. Cek cepat

| Buka | Hasil yang diharapkan |
|---|---|
| http://localhost:8000/api/ping | `"status":"ok"` |
| http://localhost:8000/api/ringkasan | Status Siaga, 3 genangan, 4 posko, 38 orang dievakuasi |
| http://localhost:8000/api/zona-rw | 6 RW beserta statusnya |
| http://localhost:8000/api/jemput/JMP-DEMO2 | Status "Tim menuju lokasi" beserta riwayatnya |

## 3. Akun demo (password semua: `password`)

| Peran | Email |
|---|---|
| Admin Kelurahan | admin@siagagenang.test |
| Ketua RT 01 / RW 06 | rt01.rw06@siagagenang.test |
| Petugas RW 01 | rw01@siagagenang.test |
| Petugas RW 05 | rw05@siagagenang.test |
| Petugas RW 06 | rw06@siagagenang.test |
| Petugas RW 04 Paccerakkang | rw04.paccerakkang@siagagenang.test |
| Tim Evakuasi (Karang Taruna) | tim@siagagenang.test |
| Tim Evakuasi RW 06 | tim2@siagagenang.test |
| Pengelola Posko Kantor Kelurahan | posko.kelurahan@siagagenang.test |
| Pengelola Posko Masjid Nurul Ikhlas | posko.nurulikhlas@siagagenang.test |

Akun ini hanya untuk penilaian. Ganti password-nya sebelum dipakai sungguhan.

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
| GET | `/ringkasan` | Status, angka ringkasan, dan peringatan |
| GET | `/zona-rw` | Status tiap RW |
| GET | `/area-genang` | Lorong beserta zonanya |
| GET | `/wilayah` | Daftar RW dan RT (untuk pilihan di formulir) |
| GET | `/posko` | Posko + kebutuhan mendesak |
| GET | `/laporan` | Laporan terverifikasi (untuk peta) |
| POST | `/jemput` | Kirim permintaan jemput, membalas `kode` lacak |
| GET | `/jemput/{kode}` | Lacak status penjemputan |
| POST | `/laporan` | Kirim laporan genangan atau saluran. Mengembalikan `id` dan `kunci` untuk melacaknya |
| GET | `/laporan/{id}/lacak?kunci=...` | Perkembangan laporan untuk pelapornya |
| POST | `/laporan/{id}/konfirmasi` | Warga lain mengonfirmasi laporan aktif. Memperpanjang masa berlaku 6 jam. `perangkat`: satu perangkat satu konfirmasi |
| POST | `/login` | Login petugas, membalas `token` |

Jemput, laporan, dan konfirmasi masing-masing dibatasi 10 kiriman per menit, login 5 kali per menit. Hitungannya terpisah, jadi konfirmasi yang ramai tidak menghalangi permintaan jemput.

**Isi formulir `POST /jemput`:**
`nama_pelapor`*, `no_hp`*, `alamat_patokan`*, `jumlah_orang`*,
`ketinggian_air`* (mata_kaki | lutut | pinggang | dada | atap),
`kondisi[]` (lansia | bayi_balita | ibu_hamil | disabilitas | sakit),
`untuk_orang_lain` (true/false), `lat`, `lng`, `rt_id`, `area_id`, `foto` (gambar, maks 4 MB).

**Isi formulir `POST /laporan`:**
`jenis`* (genangan | saluran), `rt_id`*,
`ketinggian` (wajib untuk genangan), `penyebab`
(luapan_sungai | saluran_tersumbat | sampah | resapan_tertutup | lainnya),
`area_id`, `lat`, `lng`, `deskripsi`, `nama_pelapor`, `no_hp`, `foto` (wajib untuk genangan).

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
| PATCH | `/laporan/{id}/verifikasi` | `status`: terverifikasi / ditolak / diteruskan / selesai. `alasan` wajib bila ditolak |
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
| PATCH | `/posko/{kode}` | `status`, `kapasitas`, `terisi`. Admin juga bisa mengubah nama, alamat, dan lokasi |
| PUT | `/posko/{kode}/kebutuhan` | `items[]`: `{nama_barang, status}` (dibutuhkan / cukup / berlebih) |

### Admin kelurahan

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/kelurahan/dashboard` | Ringkasan seluruh wilayah + rekap per RW |
| GET | `/kelurahan/users` | Daftar akun petugas |
| POST | `/kelurahan/users` | Buat akun petugas |
| DELETE | `/kelurahan/users/{id}` | Hapus akun |
| POST, DELETE | `/kelurahan/posko`, `/kelurahan/posko/{kode}` | Tambah atau hapus posko. Posko berisi pengungsi tidak bisa dihapus |
| POST, PATCH, DELETE | `/kelurahan/area-genang`, `/kelurahan/area-genang/{id}` | Kelola lorong dan zonanya |
| GET | `/kelurahan/analisis-genang` | Usulan zona dari pola laporan |
| GET | `/kelurahan/kejadian-banjir` | Riwayat kejadian banjir |
| POST | `/kelurahan/kejadian-banjir` | Catat kejadian baru (dengan `penyebab[]`) |

## 6. Logika otomatis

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

## 7. Pengujian

```bash
php artisan test
```

Tes fitur memakai SQLite di memori, jadi ekstensi PHP `pdo_sqlite` harus aktif.

## 8. Jika ada error

| Pesan | Solusi |
|---|---|
| `SQLSTATE[HY000] [1049] Unknown database` | Buat database `siagagenang` di HeidiSQL |
| `SQLSTATE[HY000] [2002]` | MySQL belum jalan. Klik Start All di Laragon |
| `Route [login] not defined` | Kirim header `Accept: application/json` pada request |
| Foto tidak tampil | Jalankan `php artisan storage:link` |
