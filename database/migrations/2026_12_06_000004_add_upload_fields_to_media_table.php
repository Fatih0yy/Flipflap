<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->string('file_path')->nullable()->after('duration');
            $table->foreignId('created_by')->nullable()->after('file_path')->constrained('users')->nullOnDelete();
        });
    }
    public function down(): void
    {
        Schema::table('media', function (Blueprint $table) {
            $table->dropConstrainedForeignId('created_by');
            $table->dropColumn('file_path');
        });
    }
};
