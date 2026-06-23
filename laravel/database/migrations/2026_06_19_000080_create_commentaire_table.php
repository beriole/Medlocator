<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('commentaire', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('etablissement_id')->nullable()->constrained('etablissement')->nullOnDelete();
            $table->foreignId('service_id')->nullable()->constrained('service')->nullOnDelete();
            $table->foreignId('specialiste_id')->nullable()->constrained('specialistes')->nullOnDelete();
            $table->unsignedTinyInteger('note')->nullable();
            $table->string('objet', 200)->nullable();
            $table->text('message');
            $table->boolean('visible')->default(false)->index();
            $table->timestamp('created_at')->useCurrent();

            $table->index('patient_id');
            $table->index('etablissement_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commentaire');
    }
};
