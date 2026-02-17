<?php

namespace Database\Seeders;

use App\Models\Task;
use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    public function run(): void
    {
        $elvin = User::where('email', 'elvin@taskflow.az')->first();
        $aysel = User::where('email', 'aysel@taskflow.az')->first();
        $samir = User::where('email', 'samir@taskflow.az')->first();
        $rashad = User::where('email', 'rashad@taskflow.az')->first();
        $nigar = User::where('email', 'nigar@taskflow.az')->first();

        // ===== Website Redesign =====
        $project1 = Project::where('name', 'Website Redesign')->first();

        $websiteTasks = [
            // To Do
            ['title' => 'Login səhifəsinin dizaynı', 'description' => 'Figma-da login/register səhifələrinin mockup-ı', 'status' => 'todo', 'priority' => 'high', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-20', 'position' => 1],
            ['title' => 'API dokumentasiyası yazılması', 'description' => 'Swagger ilə bütün endpoint-lərin dokumentasiyası', 'status' => 'todo', 'priority' => 'medium', 'assignee_id' => $samir->id, 'deadline' => '2026-02-22', 'position' => 2],
            ['title' => 'CI/CD pipeline qurulması', 'description' => 'GitHub Actions ilə auto deploy pipeline', 'status' => 'todo', 'priority' => 'high', 'assignee_id' => $rashad->id, 'deadline' => '2026-02-18', 'position' => 3],
            ['title' => 'User onboarding flow', 'description' => 'İlk dəfə giriş edən istifadəçilər üçün tutorial', 'status' => 'todo', 'priority' => 'low', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-25', 'position' => 4],

            // In Progress
            ['title' => 'Auth endpoint-lərinin implementasiyası', 'description' => 'Register, login, logout, refresh token endpoint-ləri', 'status' => 'in_progress', 'priority' => 'critical', 'assignee_id' => $elvin->id, 'deadline' => '2026-02-17', 'position' => 1],
            ['title' => 'Dashboard chartların qurulması', 'description' => 'Recharts ilə line, bar, pie chartlar', 'status' => 'in_progress', 'priority' => 'high', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-19', 'position' => 2],
            ['title' => 'Database schema optimizasiyası', 'description' => 'İndeksləmə, query optimization, N+1 həlli', 'status' => 'in_progress', 'priority' => 'medium', 'assignee_id' => $samir->id, 'deadline' => '2026-02-21', 'position' => 3],

            // Review
            ['title' => 'User profil səhifəsi', 'description' => 'Profil redaktə, avatar yükləmə, şifrə dəyişmə', 'status' => 'review', 'priority' => 'medium', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-16', 'position' => 1],
            ['title' => 'Email notification sistemi', 'description' => 'Task assign, deadline reminder, comment notification', 'status' => 'review', 'priority' => 'low', 'assignee_id' => $rashad->id, 'deadline' => '2026-02-18', 'position' => 2],

            // Done
            ['title' => 'Proyekt quruluşu və konfiqurasiya', 'description' => 'Laravel + Next.js boilerplate, Docker setup', 'status' => 'done', 'priority' => 'high', 'assignee_id' => $elvin->id, 'deadline' => '2026-02-10', 'position' => 1],
            ['title' => 'Design system tokenləri', 'description' => 'Rənglər, tipografiya, spacing, shadows', 'status' => 'done', 'priority' => 'medium', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-12', 'position' => 2],
            ['title' => 'Role permission sistemi', 'description' => 'Spatie ilə admin/manager/member rolları', 'status' => 'done', 'priority' => 'critical', 'assignee_id' => $elvin->id, 'deadline' => '2026-02-14', 'position' => 3],
        ];

        foreach ($websiteTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project1->id,
                'created_by' => $elvin->id,
            ]));
        }

        // ===== Mobile App v2 =====
        $project2 = Project::where('name', 'Mobile App v2')->first();

        $mobileTasks = [
            ['title' => 'Push notification inteqrasiyası', 'status' => 'todo', 'priority' => 'high', 'assignee_id' => $rashad->id, 'deadline' => '2026-02-24', 'position' => 1],
            ['title' => 'Offline mode implementasiyası', 'status' => 'todo', 'priority' => 'critical', 'assignee_id' => $samir->id, 'deadline' => '2026-02-26', 'position' => 2],
            ['title' => 'Yeni bottom navigation dizaynı', 'status' => 'in_progress', 'priority' => 'medium', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-20', 'position' => 1],
            ['title' => 'Dark mode implementasiyası', 'status' => 'in_progress', 'priority' => 'low', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-22', 'position' => 2],
            ['title' => 'Splash screen animasiyası', 'status' => 'done', 'priority' => 'low', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-10', 'position' => 1],
            ['title' => 'App icon və branding', 'status' => 'done', 'priority' => 'medium', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-08', 'position' => 2],
        ];

        foreach ($mobileTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project2->id,
                'created_by' => $aysel->id,
                'description' => null,
            ]));
        }

        // ===== API Integration =====
        $project3 = Project::where('name', 'API Integration')->first();

        $apiTasks = [
            ['title' => 'Stripe payment inteqrasiyası', 'status' => 'in_progress', 'priority' => 'critical', 'assignee_id' => $elvin->id, 'deadline' => '2026-02-19', 'position' => 1],
            ['title' => 'SMS gateway bağlantısı', 'status' => 'todo', 'priority' => 'high', 'assignee_id' => $samir->id, 'deadline' => '2026-02-23', 'position' => 1],
            ['title' => 'Email service (SendGrid) setup', 'status' => 'done', 'priority' => 'medium', 'assignee_id' => $samir->id, 'deadline' => '2026-02-12', 'position' => 1],
            ['title' => 'Webhook handler yazılması', 'status' => 'review', 'priority' => 'high', 'assignee_id' => $elvin->id, 'deadline' => '2026-02-17', 'position' => 1],
            ['title' => 'Rate limiting middleware', 'status' => 'todo', 'priority' => 'medium', 'assignee_id' => $rashad->id, 'deadline' => '2026-02-25', 'position' => 2],
        ];

        foreach ($apiTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project3->id,
                'created_by' => $samir->id,
                'description' => null,
            ]));
        }

        // ===== Marketing Campaign =====
        $project4 = Project::where('name', 'Marketing Campaign')->first();

        $marketingTasks = [
            ['title' => 'Social media content planı', 'status' => 'done', 'priority' => 'high', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-08', 'position' => 1],
            ['title' => 'Google Ads kampaniya quruluşu', 'status' => 'done', 'priority' => 'high', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-10', 'position' => 2],
            ['title' => 'Landing page A/B testi', 'status' => 'in_progress', 'priority' => 'medium', 'assignee_id' => $nigar->id, 'deadline' => '2026-02-20', 'position' => 1],
            ['title' => 'Email drip campaign', 'status' => 'todo', 'priority' => 'medium', 'assignee_id' => $aysel->id, 'deadline' => '2026-02-25', 'position' => 1],
        ];

        foreach ($marketingTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project4->id,
                'created_by' => $aysel->id,
                'description' => null,
            ]));
        }

        // ===== Database Migration (completed) =====
        $project5 = Project::where('name', 'Database Migration')->first();

        $dbTasks = [
            ['title' => 'Schema analizi', 'status' => 'done', 'priority' => 'high', 'assignee_id' => $elvin->id, 'deadline' => '2026-01-20', 'position' => 1],
            ['title' => 'Migration scriptləri', 'status' => 'done', 'priority' => 'critical', 'assignee_id' => $samir->id, 'deadline' => '2026-01-25', 'position' => 2],
            ['title' => 'Data integrity testləri', 'status' => 'done', 'priority' => 'critical', 'assignee_id' => $elvin->id, 'deadline' => '2026-01-28', 'position' => 3],
            ['title' => 'Performance benchmark', 'status' => 'done', 'priority' => 'high', 'assignee_id' => $samir->id, 'deadline' => '2026-02-01', 'position' => 4],
        ];

        foreach ($dbTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project5->id,
                'created_by' => $elvin->id,
                'description' => null,
            ]));
        }

        // ===== Security Audit =====
        $project6 = Project::where('name', 'Security Audit')->first();

        $securityTasks = [
            ['title' => 'Penetration testing', 'status' => 'todo', 'priority' => 'critical', 'assignee_id' => $elvin->id, 'deadline' => '2026-03-01', 'position' => 1],
            ['title' => 'Vulnerability scan', 'status' => 'todo', 'priority' => 'high', 'assignee_id' => $rashad->id, 'deadline' => '2026-03-05', 'position' => 2],
            ['title' => 'SSL/TLS konfiqurasiya yoxlaması', 'status' => 'in_progress', 'priority' => 'medium', 'assignee_id' => $rashad->id, 'deadline' => '2026-02-20', 'position' => 1],
        ];

        foreach ($securityTasks as $task) {
            Task::create(array_merge($task, [
                'project_id' => $project6->id,
                'created_by' => $elvin->id,
                'description' => null,
            ]));
        }
    }
}
