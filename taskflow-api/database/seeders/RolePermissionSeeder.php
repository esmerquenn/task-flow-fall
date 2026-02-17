<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Permissions
        $permissions = [
            // Project
            'project.view',
            'project.create',
            'project.update',
            'project.delete',
            // Task
            'task.view',
            'task.create',
            'task.update',
            'task.delete',
            'task.move',
            // Member
            'member.view',
            'member.invite',
            'member.remove',
            'member.role.update',
            // Comment
            'comment.create',
            'comment.delete.own',
            'comment.delete.any',
            // Activity
            'activity.view',
            // Settings
            'workspace.update',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
        }

        // Admin — hər şeyi edə bilər
        $admin = Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        $admin->syncPermissions($permissions);

        // Manager — silmə və member idarəsi məhdud
        $manager = Role::firstOrCreate(['name' => 'manager', 'guard_name' => 'web']);
        $manager->syncPermissions([
            'project.view', 'project.create', 'project.update',
            'task.view', 'task.create', 'task.update', 'task.move',
            'member.view',
            'comment.create', 'comment.delete.own',
            'activity.view',
        ]);

        // Member — yalnız öz taskları
        $member = Role::firstOrCreate(['name' => 'member', 'guard_name' => 'web']);
        $member->syncPermissions([
            'project.view',
            'task.view', 'task.move',
            'member.view',
            'comment.create', 'comment.delete.own',
            'activity.view',
        ]);
    }
}
