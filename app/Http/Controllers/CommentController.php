<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CommentController extends Controller
{
    /**
     * GET /api/comments
     */
    public function index()
    {
        $comments = Comment::with('media')->latest()->paginate(10);

        return response()->json([
            'data' => $comments->map(function ($comment) {
                return [
                    'id' => $comment->id,
                    'author_name' => $comment->author_name,
                    'body' => $comment->body,
                    'created_at' => $comment->created_at,
                    'attachment' => $comment->getFirstMedia('attachments') ? [
                        'id' => $comment->getFirstMedia('attachments')->id,
                        'url' => $comment->getFirstMediaUrl('attachments'),
                        'thumb_url' => $comment->getFirstMediaUrl('attachments', 'thumb'),
                        'name' => $comment->getFirstMedia('attachments')->file_name,
                        'size' => $comment->getFirstMedia('attachments')->size,
                        'mime_type' => $comment->getFirstMedia('attachments')->mime_type,
                    ] : null,
                ];
            }),
            'meta' => [
                'current_page' => $comments->currentPage(),
                'last_page' => $comments->lastPage(),
            ],
        ]);
    }

    /**
     * GET /api/comments/{id}
     */
    public function show(Comment $comment)
    {
        $comment->load('media');

        return response()->json([
            'id' => $comment->id,
            'author_name' => $comment->author_name,
            'body' => $comment->body,
            'created_at' => $comment->created_at,
            'attachment' => $comment->getFirstMedia('attachments') ? [
                'id' => $comment->getFirstMedia('attachments')->id,
                'url' => $comment->getFirstMediaUrl('attachments'),
                'thumb_url' => $comment->getFirstMediaUrl('attachments', 'thumb'),
                'name' => $comment->getFirstMedia('attachments')->file_name,
                'size' => $comment->getFirstMedia('attachments')->size,
                'mime_type' => $comment->getFirstMedia('attachments')->mime_type,
            ] : null,
        ]);
    }

    /**
     * POST /api/comments
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'author_name' => 'required|string|max:255',
            'body' => 'required|string|max:5000',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:10240', // 10MB
        ]);

        $comment = DB::transaction(function () use ($request, $validated) {
            $comment = Comment::create([
                'author_name' => $validated['author_name'],
                'body' => $validated['body'],
            ]);

            if ($request->hasFile('file')) {
                $comment->addMedia($request->file('file'))
                    ->toMediaCollection('attachments');
            }

            return $comment;
        });

        return response()->json([
            'message' => 'Comment created successfully.',
            'data' => [
                'id' => $comment->id,
                'author_name' => $comment->author_name,
                'body' => $comment->body,
                'attachment' => $comment->getFirstMedia('attachments') ? [
                    'url' => $comment->getFirstMediaUrl('attachments'),
                    'name' => $comment->getFirstMedia('attachments')->file_name,
                ] : null,
            ],
        ], Response::HTTP_CREATED);
    }

    /**
     * PUT /api/comments/{id}
     */
    public function update(Request $request, Comment $comment)
    {
        $validated = $request->validate([
            'author_name' => 'sometimes|required|string|max:255',
            'body' => 'sometimes|required|string|max:5000',
            'file' => 'nullable|file|mimes:jpg,jpeg,png,webp,pdf|max:10240',
            'remove_file' => 'sometimes|boolean',
        ]);

        DB::transaction(function () use ($request, $validated, $comment) {
            $comment->update([
                'author_name' => $validated['author_name'] ?? $comment->author_name,
                'body' => $validated['body'] ?? $comment->body,
            ]);

            // Remove existing file if requested
            if (!empty($validated['remove_file'])) {
                $comment->clearMediaCollection('attachments');
            }

            // Replace with new file if uploaded
            if ($request->hasFile('file')) {
                $comment->clearMediaCollection('attachments');
                $comment->addMedia($request->file('file'))
                    ->toMediaCollection('attachments');
            }
        });

        $comment->load('media');

        return response()->json([
            'message' => 'Comment updated successfully.',
            'data' => [
                'id' => $comment->id,
                'author_name' => $comment->author_name,
                'body' => $comment->body,
                'attachment' => $comment->getFirstMedia('attachments') ? [
                    'url' => $comment->getFirstMediaUrl('attachments'),
                    'name' => $comment->getFirstMedia('attachments')->file_name,
                ] : null,
            ],
        ]);
    }

    /**
     * DELETE /api/comments/{id}
     */
    public function destroy(Comment $comment)
    {
        // Media files are automatically deleted when model is deleted
        $comment->delete();

        return response()->json([
            'message' => 'Comment deleted successfully.',
        ]);
    }
}