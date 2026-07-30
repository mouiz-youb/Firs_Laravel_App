import { useEffect, useState } from 'react';
import { commentService } from '@/services/CommentService';
import { Comment } from '@/types/comments';
import CommentForm from './CommentForm';

export default function CommentList() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    setLoading(true);
    const response = await commentService.getAll();
    setComments(response.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this comment?')) return;
    await commentService.delete(id);
    fetchComments();
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="w-full flex justify-center items-center flex-col gap-3 ">
      <h1 className="text-2xl font-bold">Comments</h1>

      {/* Create Form */}
      {editingId === null && (
        <div className="p-4 border rounded-lg bg-white">
          <h2 className="text-lg font-semibold mb-4">New Comment</h2>
          <CommentForm onSuccess={fetchComments} />
        </div>
      )}

      {/* Comments */}
      <div className="w-full flex justify-center items-center flex-row flex-wrap gap-3  ">
        {comments.map((comment) => (
          <div key={comment.id} className="p-4 border rounded-lg bg-white">
            {editingId === comment.id ? (
              <>
                <h3 className="font-semibold mb-2">Edit Comment</h3>
                <CommentForm
                  comment={comment}
                  onSuccess={() => {
                    setEditingId(null);
                    fetchComments();
                  }}
                />
                <button
                  onClick={() => setEditingId(null)}
                  className="mt-2 text-sm text-gray-500 hover:underline"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-semibold">{comment.author_name}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(comment.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="space-x-2">
                    <button
                      onClick={() => setEditingId(comment.id)}
                      className="text-sm text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <p className="mt-2 text-gray-700">{comment.body}</p>

                {comment.attachment && (
                  <div className="mt-3">
                    {comment.attachment.mime_type.startsWith('image/') ? (
                      <img
                        src={comment.attachment.url}
                        alt={comment.attachment.name}
                        className="max-w-xs rounded-md border"
                      />
                    ) : (
                      <a
                        href={comment.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        📎 {comment.attachment.name}
                      </a>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}