<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;

class RouteServiceProvider extends ServiceProvider {
    public function boot(): void {
        RateLimiter::for('login', function (Request $request) {
            $email = (string)$request->input('email', 'guest');
            return Limit::perMinutes(15, 5)->by($request->ip().'|'.mb_strtolower($email));
        });
    }
}
