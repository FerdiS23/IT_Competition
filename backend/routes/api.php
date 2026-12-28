<?php

use App\Http\Controllers\Api\AreaGenangController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JemputController;
use App\Http\Controllers\Api\KelurahanController;
use App\Http\Controllers\Api\LaporanController;
use App\Http\Controllers\Api\NotifikasiController;
use App\Http\Controllers\Api\PoskoController;
use App\Http\Controllers\Api\PublikController;
use App\Http\Controllers\Api\WargaRentanController;
use App\Http\Middleware\EnsureRole;
use App\Http\Middleware\ForceJsonResponse;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| SiagaGenang API
|--------------------------------------------------------------------------
| Semua route di file ini otomatis berawalan /api
| Login memakai token Bearer (Laravel Sanctum).
*/

Route::middleware(ForceJsonResponse::class)->group(function () {

    Route::get('/ping', fn () => ['status' => 'ok', 'app' => 'SiagaGenang API']);

    // ---------------------------------------------------------------
    // Publik (tanpa login)
    // ---------------------------------------------------------------
    Route::get('/ringkasan', [PublikController::class, 'ringkasan']);
    Route::get('/zona-rw', [PublikController::class, 'zonaRw']);
    Route::get('/wilayah', [PublikController::class, 'wilayah']);
    Route::get('/area-genang', [AreaGenangController::class, 'index']);
    Route::get('/posko', [PublikController::class, 'posko']);
    Route::get('/laporan', [PublikController::class, 'laporan']);
    Route::get('/laporan/{laporan}/lacak', [LaporanController::class, 'lacak']);
    Route::get('/jemput/{kode}', [JemputController::class, 'lacak']);

    // Batas per menit untuk tiap perangkat, mencegah spam dan tebak kata sandi.
    // Nama di akhir memisahkan hitungannya: banyaknya konfirmasi tidak boleh
    // menghalangi permintaan jemput atau login petugas.
    Route::post('/jemput', [JemputController::class, 'store'])->middleware('throttle:10,1,jemput');
    Route::post('/laporan', [LaporanController::class, 'store'])->middleware('throttle:10,1,laporan');
    Route::post('/laporan/{laporan}/konfirmasi', [LaporanController::class, 'konfirmasi'])->middleware('throttle:10,1,konfirmasi');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1,login');

    // ---------------------------------------------------------------
    // Petugas (wajib login)
    // ---------------------------------------------------------------
    Route::middleware('auth:sanctum')->group(function () {

        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);

        Route::get('/notifikasi', [NotifikasiController::class, 'index']);
        Route::patch('/notifikasi/baca-semua', [NotifikasiController::class, 'bacaSemua']);
        Route::patch('/notifikasi/{notifikasi}/baca', [NotifikasiController::class, 'baca']);

        // Ketua RT/RW
        Route::middleware(EnsureRole::class.':ketua_rt,ketua_rw,admin_kelurahan')->group(function () {
            Route::get('/rt/laporan', [LaporanController::class, 'indexPetugas']);
            Route::patch('/laporan/{laporan}/verifikasi', [LaporanController::class, 'verifikasi']);

            Route::get('/warga-rentan', [WargaRentanController::class, 'index']);
            Route::post('/warga-rentan', [WargaRentanController::class, 'store']);
            Route::put('/warga-rentan/{wargaRentan}', [WargaRentanController::class, 'update']);
            Route::patch('/warga-rentan/{wargaRentan}/cek', [WargaRentanController::class, 'cek']);
            Route::delete('/warga-rentan/{wargaRentan}', [WargaRentanController::class, 'destroy']);
        });

        // Tim evakuasi
        Route::middleware(EnsureRole::class.':tim_evakuasi,admin_kelurahan')->group(function () {
            Route::get('/evakuasi/tugas', [JemputController::class, 'tugas']);
            Route::patch('/jemput/{permintaanJemput}/status', [JemputController::class, 'updateStatus']);
        });

        // Pengelola posko
        Route::middleware(EnsureRole::class.':pengelola_posko,admin_kelurahan')->group(function () {
            Route::get('/posko-saya', [PoskoController::class, 'mine']);
            Route::patch('/posko/{posko:kode}', [PoskoController::class, 'update']);
            Route::put('/posko/{posko:kode}/kebutuhan', [PoskoController::class, 'kebutuhan']);
        });

        // Admin kelurahan
        Route::middleware(EnsureRole::class.':admin_kelurahan')->prefix('kelurahan')->group(function () {
            Route::get('/dashboard', [KelurahanController::class, 'dashboard']);
            Route::get('/users', [KelurahanController::class, 'users']);
            Route::post('/users', [KelurahanController::class, 'storeUser']);
            Route::delete('/users/{user}', [KelurahanController::class, 'destroyUser']);
            Route::post('/posko', [PoskoController::class, 'store']);
            Route::delete('/posko/{posko:kode}', [PoskoController::class, 'destroy']);
            Route::get('/analisis-genang', [AreaGenangController::class, 'analisis']);
            Route::post('/area-genang', [AreaGenangController::class, 'store']);
            Route::patch('/area-genang/{areaGenang}', [AreaGenangController::class, 'update']);
            Route::delete('/area-genang/{areaGenang}', [AreaGenangController::class, 'destroy']);
            Route::get('/kejadian-banjir', [KelurahanController::class, 'kejadian']);
            Route::post('/kejadian-banjir', [KelurahanController::class, 'storeKejadian']);
        });
    });
});
