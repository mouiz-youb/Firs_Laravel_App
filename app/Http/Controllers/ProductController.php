<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Services\CloudinaryUpload;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function __construct(
        private CloudinaryUpload $cloudinary
    ) {}

    public function index()
    {
        return ProductResource::collection(Product::latest()->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'required|numeric|min:0',
            'image'       => 'required|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $product = Product::create([
            'name'        => $validated['name'],
            'description' => $validated['description'],
            'price'       => $validated['price'],
        ]);

        if ($request->hasFile('image')) {
            $result = $this->cloudinary->upload($request->file('image'), 'products');

            $product->update([
                'image_url'       => $result['url'],
                'image_public_id' => $result['public_id'],
            ]);
        }

        return new ProductResource($product);
    }

    public function show(Product $product)
    {
        return new ProductResource($product);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name'        => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'price'       => 'sometimes|required|numeric|min:0',
            'image'       => 'nullable|image|mimes:jpeg,png,jpg,webp|max:10240',
        ]);

        $product->update($validated);

        if ($request->hasFile('image')) {
            if ($product->image_public_id) {
                $this->cloudinary->destroy($product->image_public_id);
            }

            $result = $this->cloudinary->upload($request->file('image'), 'products');

            $product->update([
                'image_url'       => $result['url'],
                'image_public_id' => $result['public_id'],
            ]);
        }

        return new ProductResource($product);
    }

    public function destroy(Product $product)
    {
        if ($product->image_public_id) {
            $this->cloudinary->destroy($product->image_public_id);
        }

        $product->delete();

        return response()->noContent();
    }
}