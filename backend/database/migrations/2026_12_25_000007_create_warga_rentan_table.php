<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('warga_rentan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rt_id')->constrained('rts')->cascadeOnDelete();
            $table->string('nama_kk', 100);
            $table->string('alamat', 255);
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->json('kategori'); // ["lansia","bayi_balita","ibu_hamil","disabilitas","sakit"]
            $table->unsignedSmallInteger('jumlah_orang')->default(1);
            $table->string('no_hp', 20)->nullable();
            $table->string('status_cek', 20)->default('belum'); // belum | aman | sudah_mengungsi | butuh_jemput
            $table->timestamp('dicek_at')->nullable();
            $table->foreignId('dicek_oleh')->nullable()->constrained('users')->nullOnDelete();
            $table->string('catatan', 255)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('warga_rentan');
    }
};
