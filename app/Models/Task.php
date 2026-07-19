<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    // Tells Laravel it's safe to insert data into these columns
    protected $fillable = [
        'title',
        'description',
    ];
}