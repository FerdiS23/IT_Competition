<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Area/jalan beserta urutan terendamnya, diisi dari pengalaman warga dan RT/RW.
// Zona 1 = kena air duluan, Zona 2 = menyusul, Zona 3 = terakhir atau jarang.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('area_genang', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rw_id')->constrained('rws')->cascadeOnDelete();
            $table->string('nama', 100); // contoh: Jl. Kotipa XIV
            $table->unsignedTinyInteger('zona')->default(2);
            $table->string('catatan', 255)->nullable();
            $table->timestamps();
            $table->unique(['rw_id', 'nama']);
        });

        Schema::table('warga_rentan', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->after('rt_id')->constrained('area_genang')->nullOnDelete();
        });

        Schema::table('laporan', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->after('rt_id')->constrained('area_genang')->nullOnDelete();
            $table->string('alasan_tolak', 150)->nullable()->after('status');
        });

        Schema::table('permintaan_jemput', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->after('rt_id')->constrained('area_genang')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('permintaan_jemput', fn (Blueprint $table) => $table->dropConstrainedForeignId('area_id'));
        Schema::table('laporan', function (Blueprint $table) {
            $table->dropConstrainedForeignId('area_id');
            $table->dropColumn('alasan_tolak');
        });
        Schema::table('warga_rentan', fn (Blueprint $table) => $table->dropConstrainedForeignId('area_id'));
        Schema::dropIfExists('area_genang');
    }
};
