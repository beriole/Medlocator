<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Profil patient (partage l'id de users)
        Schema::create('patients', function (Blueprint $table) {
            $table->foreignId('id')->primary()->constrained('users')->cascadeOnDelete();
            $table->date('date_naissance')->nullable();
            $table->enum('groupe_sanguin', ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])->nullable();
            $table->text('allergie')->nullable();
            $table->text('antecedents')->nullable();
            $table->string('adresse', 255)->nullable();
            $table->string('quartier', 100)->nullable();
        });

        // Profil opérateur de santé
        Schema::create('operateur_sante', function (Blueprint $table) {
            $table->foreignId('id')->primary()->constrained('users')->cascadeOnDelete();
            $table->foreignId('etablissement_id')->constrained('etablissement');
            $table->string('poste', 100)->nullable();
            $table->boolean('valide')->default(false)->index();
            $table->timestamp('date_validation')->nullable();

            $table->index('etablissement_id');
        });

        // Profil administrateur
        Schema::create('administrateurs', function (Blueprint $table) {
            $table->foreignId('id')->primary()->constrained('users')->cascadeOnDelete();
            $table->tinyInteger('niveau_acces')->default(2);
        });

        // Compte public (username, bio, boost)
        Schema::create('comptes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('username', 80)->nullable()->unique();
            $table->text('bio')->nullable();
            $table->boolean('is_boosted')->default(false);
            $table->timestamp('boost_expire')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('comptes');
        Schema::dropIfExists('administrateurs');
        Schema::dropIfExists('operateur_sante');
        Schema::dropIfExists('patients');
    }
};
