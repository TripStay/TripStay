<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('role_name', 50)->unique();
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->after('password');
            $table->foreignId('role_id')->nullable()->after('phone')->constrained('roles')->nullOnDelete();
            $table->enum('status', ['active', 'inactive', 'suspended'])->default('active')->after('role_id');
        });

        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('full_name', 150);
            $table->unsignedInteger('point_balance')->default(0);
            $table->timestamps();
        });

        Schema::create('partners', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('company_name', 150);
            $table->enum('verify_status', ['pending', 'verified', 'rejected'])->default('pending');
            $table->foreignId('verified_by_admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('hotels', function (Blueprint $table) {
            $table->id();
            $table->foreignId('partner_id')->constrained('partners')->cascadeOnDelete();
            $table->string('slug', 160)->unique();
            $table->enum('property_type', ['villa', 'hotel'])->default('villa');
            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->text('address');
            $table->string('city', 100);
            $table->string('region', 100)->nullable();
            $table->unsignedTinyInteger('bedrooms')->default(2);
            $table->unsignedTinyInteger('max_guests')->default(4);
            $table->boolean('featured')->default(false);
            $table->enum('status', ['pending', 'active', 'inactive', 'rejected'])->default('pending');
            $table->foreignId('verified_by_admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('hotel_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('hotels')->cascadeOnDelete();
            $table->string('photo_url', 255);
            $table->timestamps();
        });

        Schema::create('facilities', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('type', 50);
            $table->timestamps();
        });

        Schema::create('hotel_facilities', function (Blueprint $table) {
            $table->foreignId('hotel_id')->constrained('hotels')->cascadeOnDelete();
            $table->foreignId('facility_id')->constrained('facilities')->cascadeOnDelete();
            $table->primary(['hotel_id', 'facility_id']);
        });

        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hotel_id')->constrained('hotels')->cascadeOnDelete();
            $table->string('room_name', 100);
            $table->string('room_type', 50);
            $table->decimal('base_price', 12, 2);
            $table->unsignedTinyInteger('capacity')->default(2);
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('hotel_facilities');
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('hotel_photos');
        Schema::dropIfExists('hotels');
        Schema::dropIfExists('partners');
        Schema::dropIfExists('customers');

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('role_id');
            $table->dropColumn(['phone', 'status']);
        });

        Schema::dropIfExists('roles');
    }
};
