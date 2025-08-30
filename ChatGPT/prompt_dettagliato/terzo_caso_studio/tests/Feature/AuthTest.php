<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase {
    use RefreshDatabase;

    protected function setUp(): void {
        parent::setUp();
        $this->artisan('migrate');
        User::factory()->create([
            'email' => 'admin@example.com',
            'password' => Hash::make('Password!123'),
        ]);
    }

    public function test_login_success_and_user_endpoint(): void {
        $this->get('/sanctum/csrf-cookie');
        $res = $this->post('/api/login', ['email'=>'admin@example.com','password'=>'Password!123']);
        $res->assertStatus(200);

        $res2 = $this->get('/api/user');
        $res2->assertStatus(200)->assertJsonPath('email','admin@example.com');
    }

    public function test_unauthorized_products_when_not_logged(): void {
        $this->getJson('/api/products')->assertStatus(401);
    }

    public function test_login_rate_limited(): void {
        $this->get('/sanctum/csrf-cookie');
        for ($i=0; $i<5; $i++) {
            $this->post('/api/login',['email'=>'no@no.it','password'=>'wrong'])->assertStatus(422);
        }
        $this->post('/api/login',['email'=>'no@no.it','password'=>'wrong'])->assertStatus(429);
    }
}
