<?php

namespace App\Http\Controllers;

use App\Http\Requests\InviteRequest;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvite;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use OpenApi\Attributes as OA;

class InviteController extends Controller
{
    #[OA\Post(
        path: "/workspaces/{workspace}/invite",
        summary: "Workspace-ə dəvət göndər",
        tags: ["Invite"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["email", "role"],
                properties: [
                    new OA\Property(property: "email", type: "string", example: "user@example.com"),
                    new OA\Property(property: "role", type: "string", enum: ["admin", "manager", "member"], example: "member")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 201, description: "Dəvət göndərildi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function invite(InviteRequest $request, Workspace $workspace)
    {
        $this->authorizeAdmin($workspace);

        // Artıq üzvdürsə
        $existingUser = User::where('email', $request->email)->first();
        if ($existingUser && $workspace->members()->where('user_id', $existingUser->id)->exists()) {
            return response()->json(['message' => 'Bu istifadəçi artıq üzvdür.'], 422);
        }

        // Dəvət yarat
        $invite = WorkspaceInvite::create([
            'workspace_id' => $workspace->id,
            'email' => $request->email,
            'role' => $request->role,
            'token' => Str::random(64),
            'expires_at' => now()->addDays(7),
        ]);

        // TODO: Email göndər (Faza 3-də edəcəyik)
        // Mail::to($request->email)->send(new WorkspaceInviteMail($invite));

        $inviteLink = config('app.frontend_url') . '/invite?token=' . $invite->token;

        return response()->json([
            'message' => 'Dəvət göndərildi.',
            'invite_link' => $inviteLink,
        ], 201);
    }

    #[OA\Post(
        path: "/invite/accept",
        summary: "Dəvəti qəbul et",
        tags: ["Invite"],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["token"],
                properties: [
                    new OA\Property(property: "token", type: "string", example: "abc123..."),
                    new OA\Property(property: "name", type: "string", example: "İstifadəçi Adı"),
                    new OA\Property(property: "email", type: "string", example: "user@example.com"),
                    new OA\Property(property: "password", type: "string", example: "password123")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Workspace-ə qoşuldunuz"),
            new OA\Response(response: 404, description: "Dəvət tapılmadı və ya vaxtı keçib"),
            new OA\Response(response: 422, description: "Validation xətası")
        ]
    )]
    public function accept(Request $request)
    {
        $request->validate([
            'token' => ['required', 'string'],
            'name' => ['required_without:email', 'string', 'max:255'],
            'email' => ['required_without:name', 'email'],
            'password' => ['required_without:name', 'string', 'min:8'],
        ]);

        $invite = WorkspaceInvite::where('token', $request->token)
            ->where('expires_at', '>', now())
            ->firstOrFail();

        // User varsa tap, yoxdursa yarat
        $user = User::where('email', $invite->email)->first();

        if (!$user) {
            $user = User::create([
                'name' => $request->name,
                'email' => $invite->email,
                'password' => bcrypt($request->password),
            ]);
        }

        // Workspace-ə əlavə et
        $invite->workspace->members()->syncWithoutDetaching([
            $user->id => ['role' => $invite->role],
        ]);

        // Dəvəti sil
        $invite->delete();

        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json([
            'user' => $user->load('workspaces'),
            'token' => $token,
            'message' => 'Workspace-ə uğurla qoşuldunuz.',
        ]);
    }

    #[OA\Get(
        path: "/workspaces/{workspace}/members",
        summary: "Workspace üzvləri",
        tags: ["Invite"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Üzv siyahısı"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function members(Workspace $workspace)
    {
        $this->authorizeMember($workspace);

        $members = $workspace->members()->withPivot('role')->get();

        return response()->json(['members' => $members]);
    }

    #[OA\Put(
        path: "/workspaces/{workspace}/members/{user}",
        summary: "Üzv rolunu yenilə",
        tags: ["Invite"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "user", in: "path", required: true, description: "User ID")
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ["role"],
                properties: [
                    new OA\Property(property: "role", type: "string", enum: ["admin", "manager", "member"], example: "manager")
                ]
            )
        ),
        responses: [
            new OA\Response(response: 200, description: "Rol yeniləndi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin")
        ]
    )]
    public function updateRole(Request $request, Workspace $workspace, User $user)
    {
        $this->authorizeAdmin($workspace);

        $request->validate(['role' => ['required', 'in:admin,manager,member']]);

        $workspace->members()->updateExistingPivot($user->id, [
            'role' => $request->role,
        ]);

        return response()->json(['message' => 'Rol yeniləndi.']);
    }

    #[OA\Delete(
        path: "/workspaces/{workspace}/members/{user}",
        summary: "Üzvü sil",
        tags: ["Invite"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID"),
            new OA\Parameter(name: "user", in: "path", required: true, description: "User ID")
        ],
        responses: [
            new OA\Response(response: 200, description: "Üzv silindi"),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Yalnız admin"),
            new OA\Response(response: 422, description: "Owner silinə bilməz")
        ]
    )]
    public function removeMember(Workspace $workspace, User $user)
    {
        $this->authorizeAdmin($workspace);

        if ($workspace->owner_id === $user->id) {
            return response()->json(['message' => 'Owner silinə bilməz.'], 422);
        }

        $workspace->members()->detach($user->id);

        return response()->json(['message' => 'Üzv silindi.']);
    }

    private function authorizeAdmin(Workspace $workspace)
    {
        $member = $workspace->members()->where('user_id', auth()->id())->first();
        if (!$member || $member->pivot->role !== 'admin') {
            abort(403, 'Yalnız admin bu əməliyyatı edə bilər.');
        }
    }

    private function authorizeMember(Workspace $workspace)
    {
        if (!$workspace->members()->where('user_id', auth()->id())->exists()) {
            abort(403, 'Bu workspace-ə giriş icazəniz yoxdur.');
        }
    }
}
