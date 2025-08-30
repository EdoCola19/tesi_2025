<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductUpdateRequest extends FormRequest {
    public function authorize(): bool { return true; }

    public function rules(): array {
        $id = $this->route('id');
        return [
            'name'  => ['sometimes','required','string','max:120'],
            'sku'   => ['sometimes','required','string','max:32', Rule::unique('products','sku')->ignore($id)],
            'price' => ['sometimes','required','numeric','min:0'],
            'stock' => ['sometimes','required','integer','min:0'],
        ];
    }

    public function messages(): array {
        return ['sku.unique' => 'Lo SKU deve essere univoco.'];
    }
}
