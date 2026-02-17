<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class LogoutController extends Controller
{
    #[OA\Post(
        path: "/logout",
        summary: "İstifadəçi çıxışı",
        tags: ["Auth"],
        security: [["bearerAuth" => []]],
        responses: [
            new OA\Response(response: 200, description: "Uğurla çıxış edildi"),
            new OA\Response(response: 401, description: "Unauthorized")
        ]
    )]
    public function __invoke(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Uğurla çıxış edildi.']);
    }
}
