<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductStoreRequest extends FormRequest {
    public function authorize(): bool { return true; }

    public function rules(): array {
        return [
            'name'  => ['required','string','max:120'],
            'sku'   => ['required','string','max:32','unique:products,sku'],
            'price' => ['required','numeric','min:0'],
            'stock' => ['required','integer','min:0'],
        ];
    }

    public function messages(): array {
        return [
            'sku.unique' => 'Lo SKU deve essere univoco.',
        ];
    }
}
