<?php

namespace App\Http\Controllers;

use App\Models\Space;
use App\Models\Workspace;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class SpaceController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/workspaces/{workspace}/spaces",
        summary: "Workspace space-ləri",
        tags: ["Space"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Space siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Workspace $workspace)
    {
        $this->getWorkspace($workspace->id);

        $spaces = $workspace->spaces()
            ->withCount('projects')
            ->with(['projects' => function ($query) {
                $query->select('id', 'space_id', 'name', 'status');
            }])
            ->orderBy('position')
            ->get();

        return response()->json(['spaces' => $spaces]);
    }

    #[OA\Post(
        path: "/workspaces/{workspace}/spaces",
        summary: "Yeni space yarat",
        tags: ["Space"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Marketing")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Space yaradıldı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(Request $request, Workspace $workspace)
    {
        $this->requireRole($workspace->id, ['admin', 'manager']);

        $request->validate([
            'name' => ['required', 'string', 'max:100'],
        ]);

        $maxPosition = $workspace->spaces()->max('position') ?? -1;

        $space = Space::create([
            'workspace_id' => $workspace->id,
            'name' => $request->name,
            'position' => $maxPosition + 1,
        ]);

        return response()->json(['space' => $space], 201);
    }

    #[OA\Put(
        path: "/spaces/{space}",
        summary: "Space-i yenilə",
        tags: ["Space"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "space", in: "path", required: true, description: "Space ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Updated Name")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Space yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function update(Request $request, Space $space)
    {
        $this->requireRole($space->workspace_id, ['admin', 'manager']);

        $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
        ]);

        $space->update($request->only(['name']));

        return response()->json(['space' => $space]);
    }

    #[OA\Delete(
        path: "/spaces/{space}",
        summary: "Space-i sil",
        tags: ["Space"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "space", in: "path", required: true, description: "Space ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Space silindi"),
            new OA\Response(response: 400, description: "Space-də proyektlər var"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin/manager"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function destroy(Space $space)
    {
        $this->requireRole($space->workspace_id, ['admin', 'manager']);

        if ($space->projects()->count() > 0) {
            return response()->json([
                'message' => 'Bu space-də proyektlər var. Əvvəlcə proyektləri silin və ya başqa space-ə köçürün.',
            ], 400);
        }

        $space->delete();

        return response()->json(['message' => 'Space silindi.']);
    }

    #[OA\Patch(
        path: "/workspaces/{workspace}/spaces/reorder",
        summary: "Space-ləri yenidən sırala",
        tags: ["Space"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["spaces"],
                properties: [
                    new OA\Property(
                        property: "spaces",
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
    public function reorder(Request $request, Workspace $workspace)
    {
        $this->requireRole($workspace->id, ['admin', 'manager']);

        $request->validate([
            'spaces' => ['required', 'array'],
            'spaces.*.id' => ['required', 'exists:spaces,id'],
            'spaces.*.position' => ['required', 'integer', 'min:0'],
        ]);

        foreach ($request->spaces as $spaceData) {
            Space::where('id', $spaceData['id'])
                ->where('workspace_id', $workspace->id)
                ->update(['position' => $spaceData['position']]);
        }

        return response()->json(['message' => 'Sıralama yeniləndi.']);
    }
}
