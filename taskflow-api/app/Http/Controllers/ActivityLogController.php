<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class ActivityLogController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/workspaces/{workspace}/activities",
        summary: "Workspace aktivlik jurnalı",
        tags: ["Activity"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "per_page", in: "query", required: false, description: "Səhifə başına say", schema: new OA\Schema(type: "integer", default: 20))
        ],
        responses: [
            new OA\Response(response: 200, description: "Aktivlik siyahısı (paginated)"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index(Request $request, $workspaceId)
    {
        $this->getWorkspace($workspaceId);

        $activities = ActivityLog::where('workspace_id', $workspaceId)
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->paginate($request->get('per_page', 20));

        return response()->json($activities);
    }
}
