import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Image as ImageIcon, Search, Layers } from 'lucide-react';
import { Product } from '../types/product';
import { ProductForm } from './ProductForm';

const API_BASE_URL = '/api/products';

export const ProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Fetch products from API (handles Laravel ProductResource wrapper)
  const fetchProducts = async () => {
    try {
      const res = await axios.get(API_BASE_URL);
      // ProductResource collection returns array inside 'data'
      setProducts(res.data.data || res.data);
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Save product (handles store and multipart update)
  const handleSaveProduct = async (formData: FormData) => {
    setIsLoading(true);
    try {
      if (editingProduct) {
        // Laravel spoofing method for multipart PUT requests
        formData.append('_method', 'PUT');
        await axios.post(`${API_BASE_URL}/${editingProduct.id}`, formData);
      } else {
        await axios.post(API_BASE_URL, formData);
      }
      await fetchProducts();
      setIsModalOpen(false);
      setEditingProduct(null);
    } catch (err) {
      console.error('Error saving product', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/${id}`);
      setProducts(products.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete product', err);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Product Inventory</h1>
            <p className="text-slate-400 text-sm mt-1">
              Spatie Media Library + Cloudinary Storage Management
            </p>
          </div>
          <button
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/25"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Total: {filteredProducts.length} items
          </span>
        </div>

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const primaryImage = product.images && product.images.length > 0 ? product.images[0].url : null;
            
            return (
              <div
                key={product.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Thumbnail Banner */}
                  <div className="h-48 bg-slate-950 relative overflow-hidden border-b border-slate-800 flex items-center justify-center">
                    {primaryImage ? (
                      <img
                        src={primaryImage}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex flex-col items-center space-y-1 text-slate-600">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-[10px] uppercase tracking-wider">No Media</span>
                      </div>
                    )}

                    {/* Image Count Badge */}
                    {product.images?.length > 1 && (
                      <div className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-md text-slate-300 px-2 py-1 rounded-md text-[10px] font-medium flex items-center space-x-1 border border-slate-700">
                        <Layers className="w-3 h-3" />
                        <span>+{product.images.length - 1} more</span>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white text-base truncate">{product.name}</h3>
                      <span className="text-indigo-400 font-bold text-sm">
                        ${Number(product.price).toFixed(2)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 line-clamp-2">
                      {product.description || 'No description available.'}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-4 border-t border-slate-800/60 bg-slate-900/40 flex items-center justify-end space-x-2">
                  <button
                    onClick={() => {
                      setEditingProduct(product);
                      setIsModalOpen(true);
                    }}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Form Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <ProductForm
              initialData={editingProduct}
              onSubmit={handleSaveProduct}
              onCancel={() => {
                setIsModalOpen(false);
                setEditingProduct(null);
              }}
              isLoading={isLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};