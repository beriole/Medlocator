<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('service', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained('etablissement')->cascadeOnDelete();
            $table->string('nom', 120);
            $table->enum('type_service', ['urgences', 'reanimation', 'chirurgie', 'pediatrie', 'maternite', 'medecine_generale', 'autre']);
            $table->unsignedSmallInteger('lits_total')->default(0);
            $table->unsignedSmallInteger('lits_disponibles')->default(0)->index();
            $table->unsignedSmallInteger('lits_occupes')->default(0);
            $table->unsignedSmallInteger('lits_maintenance')->default(0);
            $table->enum('statut_service', ['ouvert', 'ferme', 'surcharge'])->default('ouvert')->index();
            $table->timestamp('derniere_maj')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('etablissement_id');
            $table->index('type_service');
        });

        Schema::create('infrastructure', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained('service')->cascadeOnDelete();
            $table->string('nom', 150);
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('quantite')->default(1);
            $table->enum('etat', ['disponible', 'en_usage', 'maintenance'])->default('disponible')->index();

            $table->index('service_id');
        });

        Schema::create('disponibilite_historique', function (Blueprint $table) {
            $table->id();
            $table->foreignId('service_id')->constrained('service')->cascadeOnDelete();
            $table->unsignedSmallInteger('lits_disponibles');
            $table->unsignedSmallInteger('lits_occupes');
            $table->unsignedSmallInteger('lits_maintenance');
            $table->timestamp('created_at')->useCurrent();

            $table->index(['service_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disponibilite_historique');
        Schema::dropIfExists('infrastructure');
        Schema::dropIfExists('service');
    }
};
