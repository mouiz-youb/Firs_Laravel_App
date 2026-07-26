import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, Package, ImageOff } from 'lucide-react';
import { Product } from '../types/product';
import { ProductForm } from './ProductForm';
import { ImageCarousel } from './ImageCarousel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';

const API_BASE_URL = '/api/products';

export const ProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setIsFetching(true);
    try {
      const res = await axios.get(API_BASE_URL);
      // Handle both wrapped and unwrapped responses
      const data = res.data.data ?? res.data;
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch products', err);
      setProducts([]);
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Save product
  const handleSaveProduct = async (formData: FormData) => {
    setIsLoading(true);
    try {
      if (editingProduct) {
        formData.append('_method', 'PUT');
        await axios.post(`${API_BASE_URL}/${editingProduct.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await axios.post(API_BASE_URL, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await fetchProducts();
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (err: any) {
      console.error('Error saving product', err);
      alert(err.response?.data?.message || 'Failed to save product');
    } finally {
      setIsLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await axios.delete(`${API_BASE_URL}/${deleteTarget.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete product', err);
      alert('Failed to delete product');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Product Inventory
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Spatie Media Library + Cloudinary Storage
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>

        {/* Search Bar */}
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="p-4 flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-medium ml-auto">
              {filteredProducts.length} of {products.length} items
            </span>
          </CardContent>
        </Card>

        {/* Loading State */}
        {isFetching && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} className="bg-slate-900 border-slate-800 overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isFetching && filteredProducts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package className="h-16 w-16 text-slate-700 mb-4" />
            <h3 className="text-lg font-semibold text-slate-400">No products found</h3>
            <p className="text-sm text-slate-500 mt-1">
              {search ? 'Try a different search term' : 'Get started by adding your first product'}
            </p>
            {!search && (
              <Button onClick={openCreate} className="mt-4 bg-indigo-600 hover:bg-indigo-500">
                <Plus className="w-4 h-4 mr-2" /> Add Product
              </Button>
            )}
          </div>
        )}

        {/* Product Grid */}
        {!isFetching && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="bg-slate-900 border-slate-800 overflow-hidden hover:border-slate-700 transition-all group flex flex-col"
              >
                {/* Image Section with Carousel */}
                <div className="h-48 bg-slate-950 relative overflow-hidden border-b border-slate-800">
                  {product.images.length > 0 ? (
                    <ImageCarousel
                      images={product.images}
                      alt={product.name}
                      className="h-full"
                    />
                  ) : product.thumbnail_url ? (
                    <img
                      src={product.thumbnail_url}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-600">
                      <ImageOff className="w-8 h-8 mb-2" />
                      <span className="text-[10px] uppercase tracking-wider">No Media</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <CardContent className="p-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-white text-sm truncate flex-1" title={product.name}>
                      {product.name}
                    </h3>
                    <span className="text-indigo-400 font-bold text-sm shrink-0">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 flex-1">
                    {product.description || 'No description available.'}
                  </p>

                  <div className="flex items-center gap-2 mt-3">
                    <Badge
                      variant={product.is_active ? 'default' : 'secondary'}
                      className="text-[10px]"
                    >
                      {product.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                    <span className="text-[10px] text-slate-500">
                      Stock: {product.stock}
                    </span>
                  </div>
                </CardContent>

                {/* Actions */}
                <div className="px-4 pb-4 flex items-center justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(product)}
                    className="text-slate-400 hover:text-white hover:bg-slate-800 h-8 w-8 p-0"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(product)}
                    className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 h-8 w-8 p-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-white max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingProduct ? 'Edit Product' : 'Create New Product'}
            </DialogTitle>
          </DialogHeader>
          <ProductForm
            initialData={editingProduct}
            onSubmit={handleSaveProduct}
            onCancel={() => {
              setIsModalOpen(false);
              setEditingProduct(null);
            }}
            isLoading={isLoading}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete "{deleteTarget?.name}"? This will also remove all images from Cloudinary. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProduct}
              className="bg-red-600 hover:bg-red-500 text-white"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};