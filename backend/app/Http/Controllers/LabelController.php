<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreLabelRequest;
use App\Models\SavedAddress;
use App\Models\ShipmentLabel;
use App\Services\EasyPostService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LabelController extends Controller
{
    private EasyPostService $easyPostService;

    public function __construct(EasyPostService $easyPostService)
    {
        $this->easyPostService = $easyPostService;
    }

    /**
     * Display a listing of the user's shipment labels.
     */
    public function index(Request $request): JsonResponse
    {
        $labels = ShipmentLabel::where('user_id', $request->user()->id)
            ->latest()
            ->paginate(10);

        return response()->json($labels);
    }

    /**
     * Store a newly created shipment label.
     */
    public function store(StoreLabelRequest $request): JsonResponse
    {
        try {
            // Prepare payload for EasyPost
            $payload = $request->validated();

            // Call EasyPost service
            $easyPostResult = $this->easyPostService->createAndBuyShipment($payload);

            // Create shipment label record
            $label = ShipmentLabel::create([
                'user_id' => $request->user()->id,
                'from_name' => $payload['from_name'],
                'from_street1' => $payload['from_street1'],
                'from_street2' => $payload['from_street2'] ?? null,
                'from_city' => $payload['from_city'],
                'from_state' => $payload['from_state'],
                'from_zip' => $payload['from_zip'],
                'to_name' => $payload['to_name'],
                'to_street1' => $payload['to_street1'],
                'to_street2' => $payload['to_street2'] ?? null,
                'to_city' => $payload['to_city'],
                'to_state' => $payload['to_state'],
                'to_zip' => $payload['to_zip'],
                'weight_oz' => $payload['weight_oz'],
                'length_in' => $payload['length_in'] ?? null,
                'width_in' => $payload['width_in'] ?? null,
                'height_in' => $payload['height_in'] ?? null,
                'easypost_shipment_id' => $easyPostResult['shipment_id'],
                'easypost_label_url' => $easyPostResult['label_url'],
                'tracking_code' => $easyPostResult['tracking_code'],
                'carrier' => $easyPostResult['carrier'],
                'service' => $easyPostResult['service'],
                'status' => $easyPostResult['status'],
            ]);

            // Save addresses if requested
            if ($request->has('save_from_address') && $request->boolean('save_from_address')) {
                SavedAddress::create([
                    'user_id' => $request->user()->id,
                    'type' => 'from',
                    'name' => $payload['from_name'],
                    'street1' => $payload['from_street1'],
                    'street2' => $payload['from_street2'] ?? null,
                    'city' => $payload['from_city'],
                    'state' => $payload['from_state'],
                    'zip' => $payload['from_zip'],
                    'label' => $request->input('from_address_label'),
                ]);
            }

            if ($request->has('save_to_address') && $request->boolean('save_to_address')) {
                SavedAddress::create([
                    'user_id' => $request->user()->id,
                    'type' => 'to',
                    'name' => $payload['to_name'],
                    'street1' => $payload['to_street1'],
                    'street2' => $payload['to_street2'] ?? null,
                    'city' => $payload['to_city'],
                    'state' => $payload['to_state'],
                    'zip' => $payload['to_zip'],
                    'label' => $request->input('to_address_label'),
                ]);
            }

            return response()->json($label, 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => $e->getMessage(),
                'error' => $e->getMessage(),
            ], 422);
        }
    }

    /**
     * Display the specified shipment label.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $label = ShipmentLabel::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json($label);
    }
}

