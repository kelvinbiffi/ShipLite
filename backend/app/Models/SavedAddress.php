<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SavedAddress extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'name',
        'street1',
        'street2',
        'city',
        'state',
        'zip',
        'label',
    ];

    /**
     * Get the user that owns the saved address.
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}

