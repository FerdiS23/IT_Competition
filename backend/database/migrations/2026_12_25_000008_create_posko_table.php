<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posko', function (Blueprint $table) {
            $table->id();
            $table->string('kode', 10)->unique(); // contoh: K1
            $table->string('nama', 150);
            $table->foreignId('rw_id')->nullable()->constrained('rws')->nullOnDelete();
            $table->string('alamat', 255)->nullable();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->unsignedInteger('kapasitas');
            $table->unsignedInteger('terisi')->default(0);
            $table->string('status', 20)->default('buka'); // buka | hampir-penuh | penuh | tutup
            $table->foreignId('pengelola_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posko');
    }
};
