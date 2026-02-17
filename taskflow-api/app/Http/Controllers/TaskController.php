<?php

namespace App\Http\Controllers;

use App\Http\Requests\TaskRequest;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use App\Models\Task;
use App\Models\Project;
use App\Models\Column;
use App\Models\ActivityLog;
use OpenApi\Attributes as OA;

class TaskController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/projects/{project}/tasks",
        summary: "Proyekt taskları (Kanban)",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Sütunlar və tasklar"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Project $project)
    {
        $this->getWorkspace($project->workspace_id);

        $columns = $project->columns()
            ->with(['tasks' => function ($q) {
                $q->with(['assignees:id,name', 'creator:id,name'])
                    ->withCount('comments')
                    ->orderBy('position');
            }])
            ->orderBy('position')
            ->get();

        return response()->json(['columns' => $columns]);
    }

    #[OA\Post(
        path: "/projects/{project}/tasks",
        summary: "Yeni task yarat",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["title"],
                properties: [
                    new OA\Property(property: "title", type: "string", example: "Login səhifəsi"),
                    new OA\Property(property: "description", type: "string", example: "İstifadəçi giriş forması"),
                    new OA\Property(property: "column_id", type: "integer", example: 1),
                    new OA\Property(property: "priority", type: "string", enum: ["low", "medium", "high", "critical"], example: "medium"),
                    new OA\Property(property: "assignee_ids", type: "array", items: new OA\Items(type: "integer"), example: [1, 2, 3]),
                    new OA\Property(property: "deadline", type: "string", format: "date", example: "2026-03-01")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Task yaradıldı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(TaskRequest $request, Project $project)
    {
        $this->requireRole($project->workspace_id, ['admin', 'manager']);

        // If column_id not provided, use first column
        $columnId = $request->column_id;
        if (!$columnId) {
            $firstColumn = $project->columns()->orderBy('position')->first();
            if (!$firstColumn) {
                return response()->json(['message' => 'Proyektdə sütun yoxdur.'], 400);
            }
            $columnId = $firstColumn->id;
        }

        // Position: sütunun sonuna əlavə et
        $maxPosition = Task::where('column_id', $columnId)->max('position') ?? 0;

        $task = Task::create([
            'project_id' => $project->id,
            'column_id' => $columnId,
            'title' => $request->title,
            'description' => $request->description,
            'priority' => $request->priority ?? 'medium',
            'created_by' => auth()->id(),
            'deadline' => $request->deadline,
            'position' => $maxPosition + 1,
        ]);

        // Çoxlu assignee əlavə et
        if ($request->has('assignee_ids') && is_array($request->assignee_ids)) {
            $task->assignees()->attach($request->assignee_ids);
        }

        ActivityLog::create([
            'workspace_id' => $project->workspace_id,
            'user_id' => auth()->id(),
            'action' => 'created',
            'subject_type' => Task::class,
            'subject_id' => $task->id,
            'properties' => [
                'title' => $task->title,
                'project' => $project->name,
            ],
        ]);

        return response()->json([
            'task' => $task->load(['assignees:id,name', 'column']),
        ], 201);
    }

    #[OA\Get(
        path: "/tasks/{task}",
        summary: "Task detalları",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Task məlumatları"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function show(Task $task)
    {
        $this->getWorkspace($task->project->workspace_id);

        $task->load([
            'assignees:id,name',
            'creator:id,name',
            'column',
            'comments' => function ($q) {
                $q->with('user:id,name')->orderBy('created_at', 'desc');
            },
            'project:id,name',
        ]);

        return response()->json(['task' => $task]);
    }

    #[OA\Put(
        path: "/tasks/{task}",
        summary: "Task yenilə",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "title", type: "string", example: "Yenilənmiş task"),
                    new OA\Property(property: "description", type: "string", example: "Yeni təsvir"),
                    new OA\Property(property: "priority", type: "string", enum: ["low", "medium", "high", "critical"]),
                    new OA\Property(property: "assignee_ids", type: "array", items: new OA\Items(type: "integer"), example: [1, 2]),
                    new OA\Property(property: "deadline", type: "string", format: "date")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Task yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function update(TaskRequest $request, Task $task)
    {
        $this->requireRole($task->project->workspace_id, ['admin', 'manager']);

        $task->update($request->validated());

        // Assignee-ləri yenilə (sync - köhnələri silir, yenilərini əlavə edir)
        if ($request->has('assignee_ids')) {
            $task->assignees()->sync($request->assignee_ids ?? []);
        }

        ActivityLog::create([
            'workspace_id' => $task->project->workspace_id,
            'user_id' => auth()->id(),
            'action' => 'updated',
            'subject_type' => Task::class,
            'subject_id' => $task->id,
            'properties' => ['title' => $task->title],
        ]);

        return response()->json([
            'task' => $task->load(['assignees:id,name', 'column']),
        ]);
    }

    #[OA\Patch(
        path: "/tasks/{task}/move",
        summary: "Task-ı başqa sütuna köçür (Drag & Drop)",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["column_id", "position"],
                properties: [
                    new OA\Property(property: "column_id", type: "integer", example: 2),
                    new OA\Property(property: "position", type: "integer", example: 0)
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Task köçürüldü"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function move(Request $request, Task $task)
    {
        $this->getWorkspace($task->project->workspace_id);

        $request->validate([
            'column_id' => ['required', 'exists:columns,id'],
            'position' => ['required', 'integer', 'min:0'],
        ]);

        $oldColumn = $task->column;
        $newColumnId = $request->column_id;
        $newPosition = $request->position;

        // Verify the column belongs to the same project
        $newColumn = Column::find($newColumnId);
        if ($newColumn->project_id !== $task->project_id) {
            return response()->json(['message' => 'Sütun bu proyektə aid deyil.'], 400);
        }

        // Yeni sütundakı taskları yenidən sırala
        Task::where('column_id', $newColumnId)
            ->where('id', '!=', $task->id)
            ->where('position', '>=', $newPosition)
            ->increment('position');

        $task->update([
            'column_id' => $newColumnId,
            'position' => $newPosition,
        ]);

        ActivityLog::create([
            'workspace_id' => $task->project->workspace_id,
            'user_id' => auth()->id(),
            'action' => 'moved',
            'subject_type' => Task::class,
            'subject_id' => $task->id,
            'properties' => [
                'title' => $task->title,
                'from' => $oldColumn->title,
                'to' => $newColumn->title,
            ],
        ]);

        return response()->json([
            'task' => $task->load(['assignees:id,name', 'column']),
            'message' => 'Task köçürüldü.',
        ]);
    }

    #[OA\Patch(
        path: "/tasks/reorder",
        summary: "Taskları yenidən sırala",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["tasks"],
                properties: [
                    new OA\Property(
                        property: "tasks",
                        type: "array",
                        items: new OA\Items(
                            properties: [
                                new OA\Property(property: "id", type: "integer"),
                                new OA\Property(property: "column_id", type: "integer"),
                                new OA\Property(property: "position", type: "integer")
                            ]
                        )
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Sıralama yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function reorder(Request $request)
    {
        $request->validate([
            'tasks' => ['required', 'array'],
            'tasks.*.id' => ['required', 'exists:tasks,id'],
            'tasks.*.column_id' => ['required', 'exists:columns,id'],
            'tasks.*.position' => ['required', 'integer', 'min:0'],
        ]);

        foreach ($request->tasks as $taskData) {
            Task::where('id', $taskData['id'])->update([
                'column_id' => $taskData['column_id'],
                'position' => $taskData['position'],
            ]);
        }

        return response()->json(['message' => 'Sıralama yeniləndi.']);
    }

    #[OA\Delete(
        path: "/tasks/{task}",
        summary: "Task sil",
        tags: ["Task"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "task", in: "path", required: true, description: "Task ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Task silindi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function destroy(Task $task)
    {
        $this->requireRole($task->project->workspace_id, ['admin', 'manager']);

        $taskTitle = $task->title;
        $workspaceId = $task->project->workspace_id;
        $task->delete();

        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => auth()->id(),
            'action' => 'deleted',
            'subject_type' => Task::class,
            'subject_id' => 0,
            'properties' => ['title' => $taskTitle],
        ]);

        return response()->json(['message' => 'Task silindi.']);
    }
}
