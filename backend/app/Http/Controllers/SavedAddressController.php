<?php

namespace App\Http\Controllers;

use App\Models\SavedAddress;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SavedAddressController extends Controller
{
    /**
     * Display a listing of the user's saved addresses.
     */
    public function index(Request $request): JsonResponse
    {
        $addresses = SavedAddress::where('user_id', $request->user()->id)
            ->orderBy('type')
            ->orderBy('label')
            ->get();

        return response()->json($addresses);
    }

    /**
     * Store a newly created saved address.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', Rule::in(['from', 'to'])],
            'name' => ['required', 'string', 'max:255'],
            'street1' => ['required', 'string', 'max:255'],
            'street2' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:255'],
            'state' => ['required', 'string', 'regex:/^[A-Z]{2}$/'],
            'zip' => ['required', 'string', 'regex:/^\d{5}$/'],
            'label' => ['nullable', 'string', 'max:255'],
        ]);

        $address = SavedAddress::create([
            'user_id' => $request->user()->id,
            ...$validated,
        ]);

        return response()->json($address, 201);
    }

    /**
     * Update the specified saved address.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $address = SavedAddress::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'type' => ['sometimes', 'required', Rule::in(['from', 'to'])],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'street1' => ['sometimes', 'required', 'string', 'max:255'],
            'street2' => ['nullable', 'string', 'max:255'],
            'city' => ['sometimes', 'required', 'string', 'max:255'],
            'state' => ['sometimes', 'required', 'string', 'regex:/^[A-Z]{2}$/'],
            'zip' => ['sometimes', 'required', 'string', 'regex:/^\d{5}$/'],
            'label' => ['nullable', 'string', 'max:255'],
        ]);

        $address->update($validated);

        return response()->json($address);
    }

    /**
     * Remove the specified saved address.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $address = SavedAddress::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $address->delete();

        return response()->json(['message' => 'Address deleted successfully']);
    }
}

