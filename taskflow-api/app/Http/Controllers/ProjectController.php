<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Column;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use App\Http\Requests\ProjectRequest;
use App\Models\ActivityLog;
use OpenApi\Attributes as OA;

class ProjectController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/workspaces/{workspace}/projects",
        summary: "Workspace proyektləri",
        tags: ["Project"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Proyekt siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Request $request, $workspaceId)
    {
        $this->getWorkspace($workspaceId);

        $query = Project::where('workspace_id', $workspaceId)
            ->withCount('tasks')
            ->with(['creator:id,name', 'space:id,name', 'columns' => function ($q) {
                $q->orderBy('position')->withCount('tasks');
            }]);

        // Filter by space if provided
        if ($request->has('space_id')) {
            $query->where('space_id', $request->space_id);
        }

        $projects = $query->orderBy('created_at', 'desc')->get();

        return response()->json(['projects' => $projects]);
    }

    #[OA\Post(
        path: "/workspaces/{workspace}/projects",
        summary: "Yeni proyekt yarat",
        tags: ["Project"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Mobile App"),
                    new OA\Property(property: "description", type: "string", example: "Mobil tətbiq layihəsi")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Proyekt yaradıldı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(ProjectRequest $request, $workspaceId)
    {
        $this->requireRole($workspaceId, ['admin', 'manager']);

        $project = Project::create([
            'workspace_id' => $workspaceId,
            'space_id' => $request->space_id,
            'name' => $request->name,
            'description' => $request->description,
            'created_by' => auth()->id(),
        ]);

        // Default sütunları yarat
        $defaultColumns = [
            ['title' => 'To Do', 'color' => '#94a3b8', 'position' => 0, 'is_final' => false],
            ['title' => 'In Progress', 'color' => '#B063FF', 'position' => 1, 'is_final' => false],
            ['title' => 'Review', 'color' => '#f59e0b', 'position' => 2, 'is_final' => false],
            ['title' => 'Done', 'color' => '#10b981', 'position' => 3, 'is_final' => true],
        ];

        foreach ($defaultColumns as $col) {
            Column::create([
                'project_id' => $project->id,
                'title' => $col['title'],
                'color' => $col['color'],
                'position' => $col['position'],
                'is_final' => $col['is_final'],
            ]);
        }

        // Activity log
        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => auth()->id(),
            'action' => 'created',
            'subject_type' => Project::class,
            'subject_id' => $project->id,
            'properties' => ['name' => $project->name],
        ]);

        return response()->json(['project' => $project], 201);
    }

    #[OA\Get(
        path: "/workspaces/{workspace}/projects/{project}",
        summary: "Proyekt detalları",
        tags: ["Project"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Proyekt məlumatları"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function show($workspaceId, Project $project)
    {
        $this->getWorkspace($workspaceId);

        $project->load([
            'columns' => function ($q) {
                $q->orderBy('position')->withCount('tasks');
            },
            'creator:id,name',
        ]);
        $project->loadCount('tasks');

        return response()->json(['project' => $project]);
    }

    #[OA\Put(
        path: "/workspaces/{workspace}/projects/{project}",
        summary: "Proyekt yenilə",
        tags: ["Project"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Updated Project"),
                    new OA\Property(property: "description", type: "string", example: "Yenilənmiş təsvir")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Proyekt yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function update(ProjectRequest $request, $workspaceId, Project $project)
    {
        $this->requireRole($workspaceId, ['admin', 'manager']);

        $project->update($request->validated());

        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => auth()->id(),
            'action' => 'updated',
            'subject_type' => Project::class,
            'subject_id' => $project->id,
            'properties' => ['name' => $project->name],
        ]);

        return response()->json(['project' => $project]);
    }

    #[OA\Delete(
        path: "/workspaces/{workspace}/projects/{project}",
        summary: "Proyekt sil",
        tags: ["Project"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "project", in: "path", required: true, description: "Project ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Proyekt silindi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function destroy($workspaceId, Project $project)
    {
        $this->requireRole($workspaceId, ['admin']);

        $projectName = $project->name;
        $project->delete();

        ActivityLog::create([
            'workspace_id' => $workspaceId,
            'user_id' => auth()->id(),
            'action' => 'deleted',
            'subject_type' => Project::class,
            'subject_id' => 0,
            'properties' => ['name' => $projectName],
        ]);

        return response()->json(['message' => 'Proyekt silindi.']);
    }
}
