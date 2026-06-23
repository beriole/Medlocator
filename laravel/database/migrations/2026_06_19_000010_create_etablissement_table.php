<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('etablissement', function (Blueprint $table) {
            $table->id();
            $table->string('nom', 150);
            $table->enum('type', ['hopital', 'clinique', 'centre_sante', 'urgences']);
            $table->string('adresse', 255);
            $table->string('quartier', 100)->nullable();
            $table->string('email', 150)->nullable();
            $table->string('telephone', 20)->nullable();
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->enum('etat', ['actif', 'suspendu', 'ferme'])->default('actif')->index();
            $table->string('logo')->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index('quartier');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('etablissement');
    }
};
