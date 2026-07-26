import React, { useState, useEffect } from "react";

import {
  FileUpload,
  FileUploadDropzone,
  FileUploadTrigger,
  FileUploadList,
  FileUploadItem,
  FileUploadItemPreview,
  FileUploadItemMetadata,
  FileUploadItemDelete,
} from "@/components/ui/file-upload";
import { Product, ProductFormData } from "../types/product";
import { Upload, Plus, X, Loader2, Sparkles } from "lucide-react";

interface ProductFormProps {
  initialData?: Product | null;
  onSubmit: (formData: FormData, isEdit: boolean, id?: number) => Promise<void>;
  onCancel?: () => void;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<{
    name: string;
    description: string;
    price: string;
  }>({
    name: "",
    description: "",
    price: "",
  });

  const [files, setFiles] = useState<File[]>([]);
  const [existingImages, setExistingImages] = useState<Product["images"]>([]);
  const [deletedMediaIds, setDeletedMediaIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        description: initialData.description || "",
        price: initialData.price.toString(),
      });
      setExistingImages(initialData.images);
      setFiles([]);
      setDeletedMediaIds([]);
    } else {
      setFormData({ name: "", description: "", price: "" });
      setExistingImages([]);
      setFiles([]);
      setDeletedMediaIds([]);
    }
  }, [initialData]);

  const handleRemoveExistingImage = (mediaId: number) => {
    setExistingImages((prev) => prev.filter((img) => img.id !== mediaId));
    setDeletedMediaIds((prev) => [...prev, mediaId]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("description", formData.description);
      payload.append("price", formData.price);

      // Append new files
      files.forEach((file) => {
        payload.append("images[]", file);
      });

      if (initialData) {
        // Method spoofing for Laravel multipart PUT requests
        payload.append("_method", "PUT");
        deletedMediaIds.forEach((id) => {
          payload.append("deleted_media_ids[]", id.toString());
        });
        await onSubmit(payload, true, initialData.id);
      } else {
        await onSubmit(payload, false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl backdrop-blur-xl">
      <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-white">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            {initialData ? "Edit Product" : "Create New Product"}
          </h2>
          <p className="text-xs text-slate-400">
            Fill in the fields below and upload media directly to Cloudinary.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Input: Name */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Product Name
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Wireless Headphones"
            className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Input: Price & Description Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Price ($)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="99.99"
              className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Description
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed product overview..."
            className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Existing Images Display */}
        {existingImages.length > 0 && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Existing Cloudinary Images
            </label>
            <div className="mt-2 grid grid-cols-4 gap-3">
              {existingImages.map((img) => (
                <div key={img.id} className="group relative overflow-hidden rounded-lg border border-slate-800">
                  <img src={img.url} alt={img.file_name} className="h-20 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingImage(img.id)}
                    className="absolute right-1 top-1 rounded-full bg-red-600/80 p-1 text-white opacity-0 transition-opacity hover:bg-red-700 group-hover:opacity-100"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dice UI File Upload Component Integration */}
        <div>
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Upload Images
          </label>
          <FileUpload
            value={files}
            onValueChange={setFiles}
            maxFiles={5}
            maxSize={5 * 1024 * 1024} // 5MB limit
            accept="image/*"
            className="w-full"
          >
            <FileUploadDropzone className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/40 p-6 text-center transition-colors hover:border-indigo-500/50 hover:bg-slate-950/80">
              <Upload className="mb-2 h-8 w-8 text-indigo-400" />
              <p className="text-sm font-medium text-slate-300">
                Drag & drop product images here, or click to browse
              </p>
              <p className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP up to 5MB each (Max 5 files)</p>
              <FileUploadTrigger className="mt-4 rounded-lg bg-indigo-600/20 px-4 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/30">
                Select Files
              </FileUploadTrigger>
            </FileUploadDropzone>

            <FileUploadList className="mt-4 space-y-2">
              {files.map((file, index) => (
                <FileUploadItem key={index} value={file} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/80 p-2">
                  <div className="flex items-center gap-3">
                    <FileUploadItemPreview className="h-10 w-10 rounded object-cover" />
                    <FileUploadItemMetadata className="text-xs text-slate-300" />
                  </div>
                  <FileUploadItemDelete className="p-1 text-slate-400 hover:text-red-400">
                    <X className="h-4 w-4" />
                  </FileUploadItemDelete>
                </FileUploadItem>
              ))}
            </FileUploadList>
          </FileUpload>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-slate-800 px-5 py-2.5 text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            {initialData ? "Save Changes" : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
};