import React, { useState, useEffect, useCallback } from 'react';
import { Product, MediaItem } from '../types/product';
import { X, Loader2, Upload, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface ProductFormProps {
  initialData?: Product | null;
  onSubmit: (formData: FormData) => Promise<void>;
  onCancel?: () => void;
  isLoading: boolean;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isLoading,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('0');
  const [sku, setSku] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<MediaItem[]>([]);
  const [deletedMediaIds, setDeletedMediaIds] = useState<number[]>([]);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setPrice(initialData.price.toString());
      setStock(initialData.stock?.toString() || '0');
      setSku(initialData.sku || '');
      setIsActive(initialData.is_active);
      setExistingImages(initialData.images);
      setFiles([]);
      setDeletedMediaIds([]);
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setStock('0');
      setSku('');
      setIsActive(true);
      setExistingImages([]);
      setFiles([]);
      setDeletedMediaIds([]);
    }
  }, [initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...newFiles].slice(0, 10)); // Max 10 images
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files) {
      const newFiles = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
      setFiles((prev) => [...prev, ...newFiles].slice(0, 10));
    }
  }, []);

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (mediaId: number) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== mediaId));
    setDeletedMediaIds((prev) => [...prev, mediaId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('stock', stock);
    formData.append('sku', sku);
    formData.append('is_active', isActive ? '1' : '0');

    files.forEach((file) => formData.append('images[]', file));
    deletedMediaIds.forEach((id) => formData.append('deleted_media_ids[]', id.toString()));

    await onSubmit(formData);
  };

  const previewUrl = (file: File) => URL.createObjectURL(file);

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-slate-300">Product Name *</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Wireless Headphones"
          required
          className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500"
        />
      </div>

      {/* Price & Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price" className="text-slate-300">Price ($) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="99.99"
            required
            className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stock" className="text-slate-300">Stock</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500"
          />
        </div>
      </div>

      {/* SKU & Active */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
        <div className="space-y-2">
          <Label htmlFor="sku" className="text-slate-300">SKU</Label>
          <Input
            id="sku"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="Auto-generated if empty"
            className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500"
          />
        </div>
        <div className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/50 p-3">
          <Label htmlFor="active" className="text-slate-300 text-sm">Active Product</Label>
          <Switch
            id="active"
            checked={isActive}
            onCheckedChange={setIsActive}
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-300">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e:any) => setDescription(e.target.value)}
          placeholder="Product description..."
          rows={3}
          className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 resize-none"
        />
      </div>

      <Separator className="bg-slate-800" />

      {/* Existing Images */}
      {existingImages.length > 0 && (
        <div className="space-y-2">
          <Label className="text-slate-300">Existing Images</Label>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {existingImages.map((img) => (
              <div key={img.id} className="group relative aspect-square rounded-lg border border-slate-800 overflow-hidden">
                <img src={img.thumb || img.url} alt={img.file_name} className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeExistingImage(img.id)}
                  className="absolute top-1 right-1 bg-red-600/90 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* File Upload Dropzone */}
      <div className="space-y-2">
        <Label className="text-slate-300">Upload Images</Label>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "relative border-2 border-dashed rounded-xl p-6 text-center transition-all",
            dragOver
              ? "border-indigo-500 bg-indigo-500/10"
              : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
          )}
        >
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <Upload className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
          <p className="text-sm text-slate-300 font-medium">
            Drag & drop images here, or click to browse
          </p>
          <p className="text-xs text-slate-500 mt-1">
            PNG, JPG, WEBP up to 10MB each (Max 10 files)
          </p>
        </div>
      </div>

      {/* New Files Preview */}
      {files.length > 0 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
          {files.map((file, idx) => (
            <div key={idx} className="group relative aspect-square rounded-lg border border-slate-800 overflow-hidden">
              <img src={previewUrl(file)} alt={file.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="absolute top-1 right-1 bg-red-600/90 hover:bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
              <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[9px] px-1 py-0.5 truncate">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isLoading || !name || !price}
          className="bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          {isLoading ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...</>
          ) : (
            <><ImagePlus className="w-4 h-4 mr-2" /> {initialData ? 'Save Changes' : 'Create Product'}</>
          )}
        </Button>
      </div>
    </form>
  );
};