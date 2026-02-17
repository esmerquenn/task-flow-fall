<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\WorkspaceRequest;
use App\Models\Workspace;
use OpenApi\Attributes as OA;

class WorkspaceController extends Controller
{
    #[OA\Get(
        path: "/workspaces",
        summary: "İstifadəçinin workspace-ləri",
        tags: ["Workspace"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(response: 200, description: "Workspace siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized")
        ]
    )]
    public function index(Request $request)
    {
        $workspaces = $request->user()->workspaces()->withCount('members', 'projects')->get();

        return response()->json(['workspaces' => $workspaces]);
    }

    #[OA\Post(
        path: "/workspaces",
        summary: "Yeni workspace yarat",
        tags: ["Workspace"],
        security: [["bearerAuth" => []]],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Yeni Layihə")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Workspace yaradıldı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function store(WorkspaceRequest $request)
    {
        $workspace = Workspace::create([
            'name' => $request->name,
            'owner_id' => $request->user()->id,
        ]);

        $workspace->members()->attach($request->user()->id, ['role' => 'admin']);

        return response()->json(['workspace' => $workspace], 201);
    }

    #[OA\Get(
        path: "/workspaces/{workspace}",
        summary: "Workspace detalları",
        tags: ["Workspace"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Workspace məlumatları"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function show(Workspace $workspace)
    {
        // Yalnız üzv olan workspace-i görsün
        $this->authorizeMember($workspace);

        return response()->json([
            'workspace' => $workspace->load(['members', 'projects']),
        ]);
    }

    #[OA\Put(
        path: "/workspaces/{workspace}",
        summary: "Workspace yenilə",
        tags: ["Workspace"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Yenilənmiş Ad")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Workspace yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin"),
            new OA\Response(response: 404, description: "Tapılmadı")
        ]
    )]
    public function update(WorkspaceRequest $request, Workspace $workspace)
    {
        $this->authorizeAdmin($workspace);

        $workspace->update($request->validated());

        return response()->json(['workspace' => $workspace]);
    }

    private function authorizeMember(Workspace $workspace)
    {
        if (!$workspace->members()->where('user_id', auth()->id())->exists()) {
            abort(403, 'Bu workspace-ə giriş icazəniz yoxdur.');
        }
    }

    private function authorizeAdmin(Workspace $workspace)
    {
        $member = $workspace->members()->where('user_id', auth()->id())->first();

        if (!$member || $member->pivot->role !== 'admin') {
            abort(403, 'Yalnız admin bu əməliyyatı edə bilər.');
        }
    }
}
