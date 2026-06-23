<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRole
{
    /**
     * Vérifie que l'utilisateur connecté possède l'un des rôles attendus
     * et que son compte est actif. Usage : ->middleware('role:admin')
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->etat === 'bloque') {
            abort(403, 'Votre compte a été bloqué. Contactez un administrateur.');
        }

        if (! empty($roles) && ! in_array($user->role, $roles, true)) {
            abort(403, "Accès réservé : vous n'avez pas les droits nécessaires.");
        }

        return $next($request);
    }
}
