export interface MediaItem {
  id: number;
  url: string;
  file_name: string;
  size: number;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  images: MediaItem[];
  created_at: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  files: File[];
  deletedMediaIds: number[];
}