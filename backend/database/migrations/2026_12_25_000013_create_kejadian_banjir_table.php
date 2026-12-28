<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kejadian_banjir', function (Blueprint $table) {
            $table->id();
            $table->foreignId('rw_id')->constrained('rws')->cascadeOnDelete();
            $table->date('tanggal');
            $table->decimal('ketinggian_maks', 4, 2)->nullable();
            $table->unsignedInteger('rumah_terdampak')->default(0);
            $table->unsignedInteger('jumlah_pengungsi')->default(0);
            $table->unsignedInteger('jumlah_evakuasi')->default(0);
            $table->json('penyebab')->nullable();
            $table->text('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kejadian_banjir');
    }
};
