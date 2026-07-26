<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /**
     * GET /api/products
     */
    public function index(): JsonResponse
    {
        $products = Product::with('media')
            ->latest()
            ->get();

        return response()->json([
            'data' => ProductResource::collection($products),
        ]);
    }

    /**
     * POST /api/products
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'sku' => 'nullable|string|max:50|unique:products',
            'is_active' => 'nullable|boolean',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp,gif|max:10240',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
        ]);

        DB::beginTransaction();
        try {
            $product = Product::create([
                'name' => $validated['name'],
                'slug' => $validated['slug'] ?? Str::slug($validated['name']),
                'description' => $validated['description'] ?? null,
                'price' => $validated['price'],
                'stock' => $validated['stock'] ?? 0,
                'sku' => $validated['sku'] ?? null,
                'is_active' => $request->boolean('is_active', true),
            ]);

            // Upload multiple images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $product->addMedia($image)
                        ->toMediaCollection('images', 'cloudinary');
                }
            }

            // Upload thumbnail
            if ($request->hasFile('thumbnail')) {
                $product->addMediaFromRequest('thumbnail')
                    ->toMediaCollection('thumbnail', 'cloudinary');
            }

            DB::commit();

            return response()->json([
                'data' => new ProductResource($product->fresh('media')),
                'message' => 'Product created successfully',
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Product creation failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Failed to create product',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * GET /api/products/{product}
     */
    public function show(Product $product): JsonResponse
    {
        return response()->json([
            'data' => new ProductResource($product->load('media')),
        ]);
    }

    /**
     * POST /api/products/{product} (with _method=PUT)
     */
    public function update(Request $request, Product $product): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0',
            'stock' => 'nullable|integer|min:0',
            'sku' => 'nullable|string|max:50|unique:products,sku,' . $product->id,
            'is_active' => 'nullable|boolean',
            'images.*' => 'nullable|image|mimes:jpeg,png,jpg,webp,gif|max:10240',
            'thumbnail' => 'nullable|image|mimes:jpeg,png,jpg,webp|max:5120',
            'deleted_media_ids' => 'nullable|array',
            'deleted_media_ids.*' => 'integer',
        ]);

        DB::beginTransaction();
        try {
            $product->update([
                'name' => $validated['name'] ?? $product->name,
                'slug' => $validated['slug'] ?? $product->slug,
                'description' => $validated['description'] ?? $product->description,
                'price' => $validated['price'] ?? $product->price,
                'stock' => $validated['stock'] ?? $product->stock,
                'sku' => $validated['sku'] ?? $product->sku,
                'is_active' => $request->has('is_active')
                    ? $request->boolean('is_active')
                    : $product->is_active,
            ]);

            // Delete specified existing media
            if ($request->has('deleted_media_ids')) {
                foreach ($request->input('deleted_media_ids', []) as $mediaId) {
                    $media = $product->media()->find($mediaId);
                    if ($media) $media->delete();
                }
            }

            // Upload new images
            if ($request->hasFile('images')) {
                foreach ($request->file('images') as $image) {
                    $product->addMedia($image)
                        ->toMediaCollection('images', 'cloudinary');
                }
            }

            // Replace thumbnail
            if ($request->hasFile('thumbnail')) {
                $product->clearMediaCollection('thumbnail');
                $product->addMediaFromRequest('thumbnail')
                    ->toMediaCollection('thumbnail', 'cloudinary');
            }

            DB::commit();

            return response()->json([
                'data' => new ProductResource($product->fresh('media')),
                'message' => 'Product updated successfully',
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Product update failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Failed to update product',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * DELETE /api/products/{product}
     */
    public function destroy(Product $product): JsonResponse
    {
        try {
            // Clear all media from Cloudinary first
            $product->clearMediaCollection('images');
            $product->clearMediaCollection('thumbnail');
            
            // Then delete the product
            $product->delete();

            return response()->json([
                'message' => 'Product deleted successfully',
            ]);
        } catch (\Exception $e) {
            Log::error('Product deletion failed', ['error' => $e->getMessage()]);
            return response()->json([
                'message' => 'Failed to delete product',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}