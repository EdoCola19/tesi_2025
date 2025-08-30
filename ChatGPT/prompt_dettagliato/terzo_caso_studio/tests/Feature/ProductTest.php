<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ProductTest extends TestCase {
    use RefreshDatabase;

    protected function login(): void {
        $this->artisan('migrate');
        $user = User::factory()->create([
            'email'=>'admin@example.com', 'password'=>Hash::make('Password!123')
        ]);
        $this->get('/sanctum/csrf-cookie');
        $this->post('/api/login',['email'=>$user->email,'password'=>'Password!123'])->assertStatus(200);
    }

    public function test_crud_with_validation(): void {
        $this->login();

        // Create
        $payload = ['name'=>'X','sku'=>'UNIQSKU1','price'=>10.50,'stock'=>5];
        $this->postJson('/api/products', $payload)->assertStatus(201)->assertJsonPath('sku','UNIQSKU1');

        // Duplicate SKU -> 422 + messaggio
        $payload2 = ['name'=>'Y','sku'=>'UNIQSKU1','price'=>9.99,'stock'=>1];
        $this->postJson('/api/products', $payload2)
            ->assertStatus(422)
            ->assertJsonPath('errors.sku.0','Lo SKU deve essere univoco.');

        // List (paginated)
        $this->getJson('/api/products?perPage=5')->assertStatus(200)->assertJsonStructure(['data','meta']);

        // Update
        $id = Product::where('sku','UNIQSKU1')->value('id');
        $this->putJson("/api/products/{$id}", ['price'=>11.00])->assertStatus(200)->assertJsonPath('price', 11.00);

        // Delete
        $this->deleteJson("/api/products/{$id}")->assertStatus(200);
    }
}
