<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShipmentLabel extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'from_name',
        'from_street1',
        'from_street2',
        'from_city',
        'from_state',
        'from_zip',
        'to_name',
        'to_street1',
        'to_street2',
        'to_city',
        'to_state',
        'to_zip',
        'weight_oz',
        'length_in',
        'width_in',
        'height_in',
        'easypost_shipment_id',
        'easypost_label_url',
        'tracking_code',
        'carrier',
        'service',
        'status',
    ];

    protected $casts = [
        'weight_oz' => 'decimal:2',
        'length_in' => 'decimal:2',
        'width_in' => 'decimal:2',
        'height_in' => 'decimal:2',
    ];

    /**
     * Get the user that owns the shipment label.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

