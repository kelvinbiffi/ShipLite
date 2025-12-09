<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('shipment_labels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            
            // From address
            $table->string('from_name');
            $table->string('from_street1');
            $table->string('from_street2')->nullable();
            $table->string('from_city');
            $table->string('from_state', 2);
            $table->string('from_zip', 5);
            
            // To address
            $table->string('to_name');
            $table->string('to_street1');
            $table->string('to_street2')->nullable();
            $table->string('to_city');
            $table->string('to_state', 2);
            $table->string('to_zip', 5);
            
            // Package attributes
            $table->decimal('weight_oz', 8, 2);
            $table->decimal('length_in', 8, 2)->nullable();
            $table->decimal('width_in', 8, 2)->nullable();
            $table->decimal('height_in', 8, 2)->nullable();
            
            // EasyPost data
            $table->string('easypost_shipment_id')->nullable();
            $table->text('easypost_label_url')->nullable();
            $table->string('tracking_code')->nullable();
            $table->string('carrier')->nullable();
            $table->string('service')->nullable();
            $table->string('status')->nullable();
            
            $table->timestamps();
            
            $table->index('user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('shipment_labels');
    }
};

