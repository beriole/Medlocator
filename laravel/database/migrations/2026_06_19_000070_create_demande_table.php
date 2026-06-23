<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('demande', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('operateur_id')->nullable()->constrained('operateur_sante')->nullOnDelete();
            $table->foreignId('service_id')->nullable()->constrained('service')->nullOnDelete();
            $table->string('objet', 255);
            $table->text('description')->nullable();
            $table->enum('type_demande', ['lit', 'rendezvous', 'information', 'urgence'])->index();
            $table->enum('statut', ['en_attente', 'en_cours', 'validee', 'rejetee', 'annulee'])->default('en_attente')->index();
            $table->timestamps();

            $table->index('patient_id');
            $table->index('operateur_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('demande');
    }
};
