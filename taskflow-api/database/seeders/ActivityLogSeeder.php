<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;

class ActivityLogSeeder extends Seeder
{
    public function run(): void
    {
        $workspace = Workspace::where('name', 'ABC Tech')->first();
        $elvin = User::where('email', 'elvin@taskflow.az')->first();
        $aysel = User::where('email', 'aysel@taskflow.az')->first();
        $samir = User::where('email', 'samir@taskflow.az')->first();
        $rashad = User::where('email', 'rashad@taskflow.az')->first();
        $nigar = User::where('email', 'nigar@taskflow.az')->first();

        $activities = [
            [
                'user_id' => $elvin->id,
                'action' => 'completed',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Role permission sistemi')->value('id') ?? 0,
                'properties' => ['title' => 'Role permission sistemi', 'project' => 'Website Redesign'],
                'created_at' => now()->subMinutes(2),
            ],
            [
                'user_id' => $aysel->id,
                'action' => 'created',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Login səhifəsinin dizaynı')->value('id') ?? 0,
                'properties' => ['title' => 'Login səhifəsinin dizaynı', 'project' => 'Website Redesign'],
                'created_at' => now()->subMinutes(15),
            ],
            [
                'user_id' => $samir->id,
                'action' => 'commented',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Database schema optimizasiyası')->value('id') ?? 0,
                'properties' => ['task' => 'Database schema optimizasiyası', 'comment' => 'Composite index əlavə etdim'],
                'created_at' => now()->subMinutes(32),
            ],
            [
                'user_id' => $rashad->id,
                'action' => 'moved',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Email notification sistemi')->value('id') ?? 0,
                'properties' => ['title' => 'Email notification sistemi', 'from' => 'in_progress', 'to' => 'review'],
                'created_at' => now()->subHour(),
            ],
            [
                'user_id' => $nigar->id,
                'action' => 'created',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'User onboarding flow')->value('id') ?? 0,
                'properties' => ['title' => 'User onboarding flow', 'project' => 'Website Redesign'],
                'created_at' => now()->subHours(2),
            ],
            [
                'user_id' => $elvin->id,
                'action' => 'created',
                'subject_type' => Project::class,
                'subject_id' => Project::where('name', 'Security Audit')->value('id') ?? 0,
                'properties' => ['name' => 'Security Audit'],
                'created_at' => now()->subHours(3),
            ],
            [
                'user_id' => $aysel->id,
                'action' => 'updated',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Design system tokenləri')->value('id') ?? 0,
                'properties' => ['title' => 'Design system tokenləri', 'field' => 'priority', 'from' => 'low', 'to' => 'medium'],
                'created_at' => now()->subHours(4),
            ],
            [
                'user_id' => $samir->id,
                'action' => 'completed',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Email service (SendGrid) setup')->value('id') ?? 0,
                'properties' => ['title' => 'Email service (SendGrid) setup', 'project' => 'API Integration'],
                'created_at' => now()->subHours(5),
            ],
            [
                'user_id' => $rashad->id,
                'action' => 'commented',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'User profil səhifəsi')->value('id') ?? 0,
                'properties' => ['task' => 'User profil səhifəsi', 'comment' => 'Avatar upload üçün S3 bucket qurdum'],
                'created_at' => now()->subHours(6),
            ],
            [
                'user_id' => $elvin->id,
                'action' => 'moved',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Auth endpoint-lərinin implementasiyası')->value('id') ?? 0,
                'properties' => ['title' => 'Auth endpoint-lərinin implementasiyası', 'from' => 'todo', 'to' => 'in_progress'],
                'created_at' => now()->subHours(8),
            ],
            [
                'user_id' => $nigar->id,
                'action' => 'completed',
                'subject_type' => Task::class,
                'subject_id' => Task::where('title', 'Social media content planı')->value('id') ?? 0,
                'properties' => ['title' => 'Social media content planı', 'project' => 'Marketing Campaign'],
                'created_at' => now()->subHours(10),
            ],
            [
                'user_id' => $aysel->id,
                'action' => 'created',
                'subject_type' => Project::class,
                'subject_id' => Project::where('name', 'Marketing Campaign')->value('id') ?? 0,
                'properties' => ['name' => 'Marketing Campaign'],
                'created_at' => now()->subDays(1),
            ],
        ];

        foreach ($activities as $activity) {
            ActivityLog::create(array_merge($activity, [
                'workspace_id' => $workspace->id,
            ]));
        }
    }
}
