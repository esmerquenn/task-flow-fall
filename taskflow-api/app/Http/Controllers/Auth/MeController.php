<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class MeController extends Controller
{
    #[OA\Get(
        path: "/me",
        summary: "Cari istifadəçi məlumatları",
        tags: ["Auth"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(response: 200, description: "İstifadəçi məlumatları"),
            new OA\Response(response: 401, description: "Unauthorized")
        ]
    )]
    public function __invoke(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('workspaces'),
        ]);
    }
}
