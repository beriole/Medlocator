<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Etablissement;
use App\Models\OperateurSante;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\View\View;

class RegisteredUserController extends Controller
{
    public function create(): View
    {
        return view('auth.register', [
            'etablissements' => Etablissement::where('etat', 'actif')->orderBy('nom')->get(['id', 'nom']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:100'],
            'prenom' => ['nullable', 'string', 'max:100'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:150', 'unique:users,email'],
            'telephone' => ['nullable', 'string', 'max:20'],
            'role' => ['required', 'in:patient,operateur'],
            'etablissement_id' => ['required_if:role,operateur', 'nullable', 'exists:etablissement,id'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $estOperateur = $data['role'] === 'operateur';

        $user = DB::transaction(function () use ($data, $estOperateur) {
            $user = User::create([
                'nom' => $data['nom'],
                'prenom' => $data['prenom'] ?? null,
                'email' => $data['email'],
                'telephone' => $data['telephone'] ?? null,
                'password' => Hash::make($data['password']),
                'role' => $data['role'],
                // Le patient est actif d'emblée ; l'opérateur attend la validation admin.
                'etat' => $estOperateur ? 'inactif' : 'actif',
            ]);

            if ($estOperateur) {
                OperateurSante::create([
                    'id' => $user->id,
                    'etablissement_id' => $data['etablissement_id'],
                    'valide' => false,
                ]);
            } else {
                Patient::create(['id' => $user->id]);
            }

            return $user;
        });

        event(new Registered($user));

        // L'opérateur non validé ne peut pas accéder à son espace : on l'informe.
        if ($estOperateur) {
            return redirect()->route('login')->with('status',
                "Votre compte opérateur a été créé. Un administrateur doit le valider avant la première connexion.");
        }

        Auth::login($user);

        return redirect()->route('patient.dashboard');
    }
}
