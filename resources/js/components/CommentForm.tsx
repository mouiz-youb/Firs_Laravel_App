import { useState, useCallback } from 'react';
import { commentService } from '../services/CommentService';
import { Comment, CommentFormData } from '../types/comments';
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadTrigger,
  FileUploadList,
  FileUploadItem,
  FileUploadItemPreview,
  FileUploadItemMetadata,
  FileUploadItemProgress,
  FileUploadItemDelete,
  FileUploadClear,
} from '@/components/ui/file-upload';

interface CommentFormProps {
  comment?: Comment | null;
  onSuccess: () => void;
}

export default function CommentForm({ comment, onSuccess }: CommentFormProps) {
  const [formData, setFormData] = useState<CommentFormData>({
    author_name: comment?.author_name || '',
    body: comment?.body || '',
    file: null,
    remove_file: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-populate file if editing
  const [existingFile, setExistingFile] = useState(
    comment?.attachment
      ? {
          name: comment.attachment.name,
          size: comment.attachment.size,
          type: comment.attachment.mime_type,
          url: comment.attachment.url,
        }
      : null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (comment) {
        await commentService.update(comment.id, formData);
      } else {
        await commentService.create(formData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection from DiceUI
  const handleFilesChange = useCallback((files: File[] | null) => {
    if (files && files.length > 0) {
      setFormData((prev) => ({ ...prev, file: files[0], remove_file: false }));
      setExistingFile(null);
    } else {
      setFormData((prev) => ({ ...prev, file: null }));
    }
  }, []);

  const handleRemoveExisting = () => {
    setExistingFile(null);
    setFormData((prev) => ({ ...prev, file: null, remove_file: true }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-md text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1">Author Name</label>
        <input
          type="text"
          value={formData.author_name}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, author_name: e.target.value }))
          }
          className="w-full px-3 py-2 border rounded-md"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Body</label>
        <textarea
          value={formData.body}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, body: e.target.value }))
          }
          className="w-full px-3 py-2 border rounded-md"
          rows={4}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Attachment</label>

        {/* Show existing file if editing and not removed */}
        {existingFile && !formData.file && (
          <div className="mb-3 p-3 border rounded-md flex items-center justify-between bg-gray-50">
            <div className="flex items-center gap-2">
              <img
                src={existingFile.url}
                alt="preview"
                className="w-10 h-10 object-cover rounded"
              />
              <span className="text-sm text-gray-700">{existingFile.name}</span>
            </div>
            <button
              type="button"
              onClick={handleRemoveExisting}
              className="text-red-500 text-sm hover:underline"
            >
              Remove
            </button>
          </div>
        )}

        {/* DiceUI File Upload - First Example from Docs */}
        <FileUpload
          value={formData.file ? [formData.file] : []}
          onValueChange={handleFilesChange}
          maxFiles={1}
        >
          <FileUploadDropzone>
            <p className="text-sm text-gray-500">Drag & drop files here</p>
            <p className="text-xs text-gray-400 mt-1">Or click to browse</p>
          </FileUploadDropzone>
          <FileUploadTrigger className="mt-2" />
          <FileUploadList>
            {formData.file && (
              <FileUploadItem value={formData.file}>
                <FileUploadItemPreview />
                <FileUploadItemMetadata />
                <FileUploadItemProgress />
                <FileUploadItemDelete />
              </FileUploadItem>
            )}
          </FileUploadList>
          <FileUploadClear />
        </FileUpload>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Saving...' : comment ? 'Update Comment' : 'Post Comment'}
      </button>
    </form>
  );
}