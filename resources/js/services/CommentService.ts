import api from '@/lib/api';
import { Comment, CommentFormData } from '../types/comments';

export const commentService = {
  getAll: async (page = 1) => {
    const { data } = await api.get(`/comments?page=${page}`);
    return data;
  },

  getById: async (id: number) => {
    const { data } = await api.get(`/comments/${id}`);
    return data as Comment;
  },

  create: async (formData: CommentFormData) => {
    const payload = new FormData();
    payload.append('author_name', formData.author_name);
    payload.append('body', formData.body);
    
    if (formData.file) {
      payload.append('file', formData.file);
    }

    const { data } = await api.post('/comments', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  update: async (id: number, formData: CommentFormData) => {
    const payload = new FormData();
    
    // Laravel PUT with FormData workaround
    payload.append('_method', 'PUT');
    payload.append('author_name', formData.author_name);
    payload.append('body', formData.body);

    if (formData.remove_file) {
      payload.append('remove_file', '1');
    }

    if (formData.file) {
      payload.append('file', formData.file);
    }

    const { data } = await api.post(`/comments/${id}`, payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  delete: async (id: number) => {
    await api.delete(`/comments/${id}`);
  },
};