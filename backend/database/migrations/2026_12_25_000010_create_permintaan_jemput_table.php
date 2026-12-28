<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('permintaan_jemput', function (Blueprint $table) {
            $table->id();
            $table->string('kode_lacak', 12)->unique(); // contoh: JMP-7KQ2D
            $table->string('sumber', 20)->default('warga'); // warga | cek_rentan
            $table->foreignId('warga_rentan_id')->nullable()->constrained('warga_rentan')->nullOnDelete();
            $table->foreignId('rt_id')->nullable()->constrained('rts')->nullOnDelete();
            $table->string('nama_pelapor', 100);
            $table->string('no_hp', 20);
            $table->boolean('untuk_orang_lain')->default(false);
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->string('alamat_patokan', 255);
            $table->unsignedSmallInteger('jumlah_orang')->default(1);
            $table->json('kondisi')->nullable(); // kategori rentan yang dicentang
            $table->string('ketinggian_air', 20); // mata_kaki | lutut | pinggang | dada | atap
            $table->string('foto')->nullable();
            $table->string('status', 30)->default('diterima')->index(); // diterima | menuju_lokasi | berhasil_dievakuasi | dibatalkan
            $table->unsignedInteger('skor_dasar')->default(0);
            $table->boolean('terverifikasi')->default(false);
            $table->foreignId('tim_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('posko_id')->nullable()->constrained('posko')->nullOnDelete();
            $table->timestamp('selesai_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permintaan_jemput');
    }
};
