<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // ketua_rt | ketua_rw | tim_evakuasi | pengelola_posko | admin_kelurahan
            $table->string('role', 30)->default('ketua_rt')->after('email')->index();
            $table->string('no_hp', 20)->nullable()->after('role');
            $table->foreignId('rw_id')->nullable()->after('no_hp')->constrained('rws')->nullOnDelete();
            $table->foreignId('rt_id')->nullable()->after('rw_id')->constrained('rts')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('rt_id');
            $table->dropConstrainedForeignId('rw_id');
            $table->dropColumn(['role', 'no_hp']);
        });
    }
};
