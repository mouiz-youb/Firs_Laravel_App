<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
class Product extends Model implements HasMedia
{
    use HasFactory, InteractsWithMedia;

    protected $fillable = [
        'name',
        'description',
        'price',
    ];
    /**
     * Register media collections for Spatie
     */
    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('images')
             ->useDisk('cloudinary');
    }
}