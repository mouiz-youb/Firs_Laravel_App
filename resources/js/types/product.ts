export interface MediaItem {
  id: number;
  url: string;
  thumb: string;
  medium: string;
  file_name: string;
  size: number;
  mime_type: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  sku: string;
  is_active: boolean;
  thumbnail_url: string | null;
  images: MediaItem[];
  images_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  stock: string;
  sku: string;
  is_active: boolean;
}