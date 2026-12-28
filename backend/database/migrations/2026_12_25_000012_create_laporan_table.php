<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('laporan', function (Blueprint $table) {
            $table->id();
            $table->string('jenis', 20); // genangan | saluran
            $table->string('penyebab', 30)->nullable(); // luapan_sungai | saluran_tersumbat | sampah | resapan_tertutup | lainnya
            $table->foreignId('rt_id')->nullable()->constrained('rts')->nullOnDelete();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->string('ketinggian', 20)->nullable(); // khusus genangan
            $table->text('deskripsi')->nullable();
            $table->string('foto')->nullable();
            $table->string('nama_pelapor', 100)->nullable();
            $table->string('no_hp', 20)->nullable();
            $table->string('status', 20)->default('menunggu')->index(); // menunggu | terverifikasi | ditolak | diteruskan | selesai
            $table->unsignedInteger('jumlah_konfirmasi')->default(0);
            $table->foreignId('diverifikasi_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('kedaluwarsa_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('laporan');
    }
};
