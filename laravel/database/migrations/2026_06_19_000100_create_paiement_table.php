<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('paiement', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->enum('objet_type', ['rendezvous', 'boost_annonce', 'boost_compte'])->index();
            $table->unsignedBigInteger('objet_id')->nullable();
            $table->decimal('montant', 10, 2);
            $table->char('devise', 3)->default('XAF');
            $table->enum('moyen_paiement', ['fapshi', 'orange_money', 'mtn_momo', 'paypal', 'virement'])->index();
            $table->enum('statut', ['en_attente', 'valide', 'echoue', 'rembourse'])->default('en_attente')->index();
            $table->string('reference', 100)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('paiement');
    }
};
