import React, { useState, useEffect } from 'react';
import { Product } from '../types/product';
import { X, Loader2, Upload, ImagePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDescription(initialData.description || '');
      setPrice(initialData.price.toString());
      setExistingImageUrl(initialData.image_url);
      setImage(null);
      setImagePreview(null);
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setExistingImageUrl(null);
      setImage(null);
      setImagePreview(null);
    }
  }, [initialData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setImage(file);
        setImagePreview(URL.createObjectURL(file));
      }
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    setExistingImageUrl(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price) return;

    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);

    if (image) {
      formData.append('image', image);
    }

    await onSubmit(formData);
  };

  const displayImage = imagePreview || existingImageUrl;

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

      {/* Price */}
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

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description" className="text-slate-300">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Product description..."
          rows={3}
          className="bg-slate-950 border-slate-800 text-white placeholder-slate-600 focus:border-indigo-500 resize-none"
        />
      </div>

      <Separator className="bg-slate-800" />

      {/* Image Upload */}
      <div className="space-y-2">
        <Label className="text-slate-300">Product Image {!initialData && '*'}</Label>
        
        {displayImage ? (
          <div className="relative w-full h-48 rounded-lg border border-slate-800 overflow-hidden group">
            <img src={displayImage} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 bg-red-600/90 hover:bg-red-500 text-white p-1.5 rounded-full transition-opacity"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={cn(
              "relative border-2 border-dashed rounded-xl p-8 text-center transition-all",
              dragOver
                ? "border-indigo-500 bg-indigo-500/10"
                : "border-slate-800 bg-slate-950/50 hover:border-slate-700"
            )}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              required={!initialData}
            />
            <Upload className="mx-auto h-8 w-8 text-indigo-400 mb-2" />
            <p className="text-sm text-slate-300 font-medium">
              Drag & drop an image here, or click to browse
            </p>
            <p className="text-xs text-slate-500 mt-1">
              PNG, JPG, WEBP up to 10MB
            </p>
          </div>
        )}
      </div>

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
          disabled={isLoading || !name || !price || (!initialData && !image)}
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