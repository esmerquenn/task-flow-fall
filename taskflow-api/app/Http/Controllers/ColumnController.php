<?php

namespace App\Http\Controllers;

use App\Models\Column;
use App\Models\Project;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ColumnController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/projects/{project}/columns",
        summary: "Proyekt sütunları",
        tags: ["Column"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Sütun siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Project $project)
    {
        $this->getWorkspace($project->workspace_id);

        $columns = $project->columns()
            ->withCount('tasks')
            ->orderBy('position')
            ->get();

        return response()->json(['columns' => $columns]);
    }

    #[OA\Post(
        path: "/projects/{project}/columns",
        summary: "Yeni sütun yarat",
        tags: ["Column"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["title"],
                properties: [
                    new OA\Property(property: "title", type: "string", example: "In Review"),
                    new OA\Property(property: "color", type: "string", example: "#f59e0b")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Sütun yaradıldı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(Request $request, Project $project)
    {
        $this->requireRole($project->workspace_id, ['admin', 'manager']);

        $request->validate([
            'title' => ['required', 'string', 'max:100'],
            'color' => ['nullable', 'string', 'max:7'],
            'is_final' => ['nullable', 'boolean'],
        ]);

        $maxPosition = $project->columns()->max('position') ?? -1;

        $column = Column::create([
            'project_id' => $project->id,
            'title' => $request->title,
            'color' => $request->color ?? '#94a3b8',
            'position' => $maxPosition + 1,
            'is_final' => $request->is_final ?? false,
        ]);

        return response()->json(['column' => $column], 201);
    }

    #[OA\Put(
        path: "/columns/{column}",
        summary: "Sütunu yenilə",
        tags: ["Column"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "column", in: "path", required: true, description: "Column ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "title", type: "string", example: "Updated Title"),
                    new OA\Property(property: "color", type: "string", example: "#10b981")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Sütun yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function update(Request $request, Column $column)
    {
        $this->requireRole($column->project->workspace_id, ['admin', 'manager']);

        $request->validate([
            'title' => ['sometimes', 'string', 'max:100'],
            'color' => ['sometimes', 'string', 'max:7'],
            'is_final' => ['sometimes', 'boolean'],
        ]);

        $column->update($request->only(['title', 'color', 'is_final']));

        return response()->json(['column' => $column]);
    }

    #[OA\Delete(
        path: "/columns/{column}",
        summary: "Sütunu sil",
        tags: ["Column"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "column", in: "path", required: true, description: "Column ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Sütun silindi"),
            new OA\Response(response: 400, description: "Sütunda task var"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function destroy(Column $column)
    {
        $this->requireRole($column->project->workspace_id, ['admin', 'manager']);

        // Check if column has tasks
        if ($column->tasks()->count() > 0) {
            return response()->json([
                'message' => 'Bu sütunda tasklar var. Əvvəlcə taskları başqa sütuna köçürün.',
            ], 400);
        }

        // Check if it's the last column
        if ($column->project->columns()->count() <= 1) {
            return response()->json([
                'message' => 'Ən azı bir sütun olmalıdır.',
            ], 400);
        }

        $column->delete();

        return response()->json(['message' => 'Sütun silindi.']);
    }

    #[OA\Patch(
        path: "/projects/{project}/columns/reorder",
        summary: "Sütunları yenidən sırala",
        tags: ["Column"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["columns"],
                properties: [
                    new OA\Property(
                        property: "columns",
                        type: "array",
                        items: new OA\Items(
                            properties: [
                                new OA\Property(property: "id", type: "integer"),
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
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function reorder(Request $request, Project $project)
    {
        $this->requireRole($project->workspace_id, ['admin', 'manager']);

        $request->validate([
            'columns' => ['required', 'array'],
            'columns.*.id' => ['required', 'exists:columns,id'],
            'columns.*.position' => ['required', 'integer', 'min:0'],
        ]);

        foreach ($request->columns as $colData) {
            Column::where('id', $colData['id'])
                ->where('project_id', $project->id)
                ->update(['position' => $colData['position']]);
        }

        return response()->json(['message' => 'Sıralama yeniləndi.']);
    }
}
