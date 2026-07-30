export interface MediaFile {
  id: number;
  url: string;
  thumb_url?: string;
  name: string;
  size: number;
  mime_type: string;
}

export interface Comment {
  id: number;
  author_name: string;
  body: string;
  created_at: string;
  attachment: MediaFile | null;
}

export interface CommentFormData {
  author_name: string;
  body: string;
  file: File | null;
  remove_file?: boolean;
}