<?php

namespace App\Traits;

use App\Models\Workspace;

trait WorkspaceAuthorization
{
    private function getWorkspace($workspaceId)
    {
        $workspace = Workspace::findOrFail($workspaceId);
        $member = $workspace->members()->where('user_id', auth()->id())->first();

        if (!$member) {
            abort(403, 'Bu workspace-ə giriş icazəniz yoxdur.');
        }

        return [$workspace, $member->pivot->role];
    }

    private function requireRole($workspaceId, array $roles)
    {
        [$workspace, $role] = $this->getWorkspace($workspaceId);

        if (!in_array($role, $roles)) {
            abort(403, 'Bu əməliyyat üçün icazəniz yoxdur.');
        }

        return $workspace;
    }
}
