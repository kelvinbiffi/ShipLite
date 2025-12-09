<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Support\Facades\Log;

class EasyPostService
{
    private Client $client;
    private string $apiKey;

    public function __construct()
    {
        $this->apiKey = config('services.easypost.key');
        
        if (empty($this->apiKey)) {
            throw new \Exception('EasyPost API key is not configured');
        }

        $this->client = new Client([
            'base_uri' => 'https://api.easypost.com/v2/',
            'headers' => [
                'Content-Type' => 'application/json',
                'Authorization' => 'Basic ' . base64_encode($this->apiKey . ':'),
            ],
        ]);
    }

    /**
     * Create and buy a shipment with USPS carrier
     *
     * @param array $payload
     * @return array
     * @throws \Exception
     */
    public function createAndBuyShipment(array $payload): array
    {
        try {
            // Prepare from address data
            $fromAddressData = [
                'name' => $payload['from_name'],
                'street1' => $payload['from_street1'],
                'city' => $payload['from_city'],
                'state' => $payload['from_state'],
                'zip' => $payload['from_zip'],
                'country' => 'US',
            ];
            
            if (!empty($payload['from_street2'])) {
                $fromAddressData['street2'] = $payload['from_street2'];
            }

            // Prepare to address data
            $toAddressData = [
                'name' => $payload['to_name'],
                'street1' => $payload['to_street1'],
                'city' => $payload['to_city'],
                'state' => $payload['to_state'],
                'zip' => $payload['to_zip'],
                'country' => 'US',
            ];
            
            if (!empty($payload['to_street2'])) {
                $toAddressData['street2'] = $payload['to_street2'];
            }

            // Prepare parcel data
            $parcelData = [
                'weight' => (float) $payload['weight_oz'],
            ];

            if (isset($payload['length_in']) && isset($payload['width_in']) && isset($payload['height_in'])) {
                $parcelData['length'] = (float) $payload['length_in'];
                $parcelData['width'] = (float) $payload['width_in'];
                $parcelData['height'] = (float) $payload['height_in'];
            }

            // Create shipment with full address and parcel objects (not just IDs)
            $shipment = $this->createShipment([
                'from_address' => $fromAddressData,
                'to_address' => $toAddressData,
                'parcel' => $parcelData,
            ]);

            // Get rates and filter for USPS
            $rates = $shipment['rates'] ?? [];
            $uspsRates = array_filter($rates, function ($rate) {
                return $rate['carrier'] === 'USPS';
            });

            if (empty($uspsRates)) {
                throw new \Exception('No USPS rates available for this package');
            }

            // Sort by price and get the cheapest
            usort($uspsRates, function ($a, $b) {
                return $a['rate'] <=> $b['rate'];
            });

            $selectedRate = reset($uspsRates);

            // Buy the shipment
            $boughtShipment = $this->buyShipment($shipment['id'], $selectedRate['id']);

            return [
                'shipment_id' => $boughtShipment['id'],
                'label_url' => $boughtShipment['postage_label']['label_url'] ?? null,
                'tracking_code' => $boughtShipment['tracker']['tracking_code'] ?? null,
                'carrier' => $selectedRate['carrier'],
                'service' => $selectedRate['service'],
                'status' => $boughtShipment['status'] ?? null,
            ];
        } catch (GuzzleException $e) {
            Log::error('EasyPost API error', [
                'message' => $e->getMessage(),
                'response' => $e->getResponse() ? $e->getResponse()->getBody()->getContents() : null,
            ]);

            $response = $e->getResponse();
            if ($response) {
                $body = json_decode($response->getBody()->getContents(), true);
                $errorMessage = $body['error']['message'] ?? 'EasyPost API error occurred';
                throw new \Exception($errorMessage);
            }

            throw new \Exception('Failed to create shipment: ' . $e->getMessage());
        }
    }

    /**
     * Create a shipment in EasyPost
     */
    private function createShipment(array $data): array
    {
        $response = $this->client->post('shipments', [
            'json' => ['shipment' => $data],
        ]);

        return json_decode($response->getBody()->getContents(), true);
    }

    /**
     * Buy a shipment with a specific rate
     */
    private function buyShipment(string $shipmentId, string $rateId): array
    {
        $response = $this->client->post("shipments/{$shipmentId}/buy", [
            'json' => ['rate' => ['id' => $rateId]],
        ]);

        return json_decode($response->getBody()->getContents(), true);
    }
}

