<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rendezvous', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->constrained('patients')->cascadeOnDelete();
            $table->foreignId('specialiste_id')->constrained('specialistes');
            $table->foreignId('etablissement_id')->constrained('etablissement');
            $table->string('objet', 255);
            $table->dateTime('date_rdv')->index();
            $table->enum('statut', ['en_attente', 'confirme', 'annule', 'effectue'])->default('en_attente')->index();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('patient_id');
            $table->index('specialiste_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rendezvous');
    }
};
