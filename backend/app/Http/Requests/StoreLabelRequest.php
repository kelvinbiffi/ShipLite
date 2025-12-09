<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLabelRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // From address
            'from_name' => ['required', 'string', 'max:255'],
            'from_street1' => ['required', 'string', 'max:255'],
            'from_street2' => ['nullable', 'string', 'max:255'],
            'from_city' => ['required', 'string', 'max:255'],
            'from_state' => ['required', 'string', 'regex:/^[A-Z]{2}$/'],
            'from_zip' => ['required', 'string', 'regex:/^\d{5}$/'],
            
            // To address
            'to_name' => ['required', 'string', 'max:255'],
            'to_street1' => ['required', 'string', 'max:255'],
            'to_street2' => ['nullable', 'string', 'max:255'],
            'to_city' => ['required', 'string', 'max:255'],
            'to_state' => ['required', 'string', 'regex:/^[A-Z]{2}$/'],
            'to_zip' => ['required', 'string', 'regex:/^\d{5}$/'],
            
            // Package attributes
            'weight_oz' => ['required', 'numeric', 'min:0.1'],
            'length_in' => ['nullable', 'numeric', 'min:0'],
            'width_in' => ['nullable', 'numeric', 'min:0'],
            'height_in' => ['nullable', 'numeric', 'min:0'],
        ];
    }
}

