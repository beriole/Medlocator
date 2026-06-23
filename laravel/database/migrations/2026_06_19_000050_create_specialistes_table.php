<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('specialistes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained('etablissement')->cascadeOnDelete();
            $table->string('nom', 100);
            $table->string('prenom', 100)->nullable();
            $table->string('specialite', 120)->index();
            $table->string('email', 150)->nullable();
            $table->string('telephone', 20)->nullable();
            $table->enum('statut', ['disponible', 'indisponible', 'en_consultation', 'conge'])->default('disponible')->index();
            $table->string('photo')->nullable();
            $table->json('jours_consultation')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->softDeletes();

            $table->index('etablissement_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('specialistes');
    }
};
