<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use OpenApi\Attributes as OA;

class RegisterController extends Controller
{
    #[OA\Post(
        path: "/register",
        summary: "Yeni istifadəçi qeydiyyatı",
        tags: ["Auth"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["name", "email", "password", "password_confirmation", "workspace_name"],
                properties: [
                    new OA\Property(property: "name", type: "string", example: "Elvin"),
                    new OA\Property(property: "email", type: "string", example: "elvin@test.com"),
                    new OA\Property(property: "password", type: "string", example: "password123"),
                    new OA\Property(property: "password_confirmation", type: "string", example: "password123"),
                    new OA\Property(property: "workspace_name", type: "string", example: "ABC Tech")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Uğurlu qeydiyyat"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function __invoke(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'workspace_name' => ['required', 'string', 'max:255'],
        ]);

        return DB::transaction(function () use ($request) {
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
            ]);

            $workspace = Workspace::create([
                'name' => $request->workspace_name,
                'owner_id' => $user->id,
            ]);

            $workspace->members()->attach($user->id, ['role' => 'admin']);

            $token = $user->createToken('auth-token')->plainTextToken;

            return response()->json([
                'user' => $user,
                'workspace' => $workspace,
                'token' => $token,
            ], 201);
        });
    }
}
