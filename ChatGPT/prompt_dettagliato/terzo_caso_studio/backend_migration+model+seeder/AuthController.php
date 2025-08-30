<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller {
    public function login(Request $request) {
        $validated = $request->validate([
            'email'    => ['required','email'],
            'password' => ['required','string','min:8'],
        ]);

        if (! Auth::attempt($validated, true)) {
            return response()->json(['message' => 'Credenziali non valide.'], 422);
        }

        $request->session()->regenerate();
        return response()->json(['message' => 'OK']);
    }

    public function logout(Request $request) {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return response()->json(['message' => 'OK']);
    }

    public function user(Request $request) {
        return response()->json($request->user());
    }
}
