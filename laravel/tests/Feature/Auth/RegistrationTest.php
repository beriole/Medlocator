<?php

test('registration screen can be rendered', function () {
    $response = $this->get('/register');

    $response->assertStatus(200);
});

test('new patients can register', function () {
    $response = $this->post('/register', [
        'nom' => 'Test',
        'prenom' => 'User',
        'email' => 'test@example.com',
        'role' => 'patient',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('patient.dashboard'));

    $this->assertDatabaseHas('users', ['email' => 'test@example.com', 'role' => 'patient', 'etat' => 'actif']);
    $this->assertDatabaseHas('patients', ['id' => \App\Models\User::where('email', 'test@example.com')->value('id')]);
});
