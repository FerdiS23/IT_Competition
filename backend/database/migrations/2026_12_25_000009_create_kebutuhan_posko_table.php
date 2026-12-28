<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kebutuhan_posko', function (Blueprint $table) {
            $table->id();
            $table->foreignId('posko_id')->constrained('posko')->cascadeOnDelete();
            $table->string('nama_barang', 100);
            $table->string('status', 20)->default('dibutuhkan'); // dibutuhkan | cukup | berlebih
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kebutuhan_posko');
    }
};
