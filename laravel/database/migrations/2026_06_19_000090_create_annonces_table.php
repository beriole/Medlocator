<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('annonces', function (Blueprint $table) {
            $table->id();
            $table->foreignId('operateur_id')->constrained('operateur_sante')->cascadeOnDelete();
            $table->string('titre', 200);
            $table->text('description');
            $table->string('fichier')->nullable();
            $table->enum('type_annonce', ['recrutement', 'information', 'evenement', 'urgence']);
            $table->boolean('is_boostee')->default(false)->index();
            $table->timestamp('boost_expire')->nullable();
            $table->boolean('visible')->default(true)->index();
            $table->timestamps();

            $table->index('operateur_id');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('annonces');
    }
};
