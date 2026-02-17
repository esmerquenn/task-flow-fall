<?php

namespace App\Http\Controllers;

use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use App\Http\Requests\CommentRequest;
use App\Models\Comment;
use App\Models\Task;
use App\Models\ActivityLog;
use OpenApi\Attributes as OA;

class CommentController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/tasks/{task}/comments",
        summary: "Task kommentləri",
        tags: ["Comment"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Komment siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Task $task)
    {
        $this->getWorkspace($task->project->workspace_id);

        $comments = $task->comments()
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['comments' => $comments]);
    }

    #[OA\Post(
        path: "/tasks/{task}/comments",
        summary: "Yeni komment əlavə et",
        tags: ["Comment"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["body"],
                properties: [
                    new OA\Property(property: "body", type: "string", example: "Bu task üzərində işləyirəm")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Komment əlavə edildi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(CommentRequest $request, Task $task)
    {
        $this->getWorkspace($task->project->workspace_id);

        $comment = Comment::create([
            'task_id' => $task->id,
            'user_id' => auth()->id(),
            'body' => $request->body,
        ]);

        ActivityLog::create([
            'workspace_id' => $task->project->workspace_id,
            'user_id' => auth()->id(),
            'action' => 'commented',
            'subject_type' => Task::class,
            'subject_id' => $task->id,
            'properties' => [
                'task' => $task->title,
                'comment' => substr($request->body, 0, 100),
            ],
        ]);

        return response()->json([
            'comment' => $comment->load('user:id,name'),
        ], 201);
    }

    #[OA\Delete(
        path: "/comments/{comment}",
        summary: "Komment sil",
        tags: ["Comment"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "comment", in: "path", required: true, description: "Comment ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Komment silindi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız öz kommenti və ya admin"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function destroy(Comment $comment)
    {
        // Yalnız öz kommentini silə bilər və ya admin
        if ($comment->user_id !== auth()->id()) {
            $workspaceId = $comment->task->project->workspace_id;
            $this->requireRole($workspaceId, ['admin']);
        }

        $comment->delete();

        return response()->json(['message' => 'Komment silindi.']);
    }
}
