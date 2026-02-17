<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class CommentSeeder extends Seeder
{
    public function run(): void
    {
        $elvin = User::where('email', 'elvin@taskflow.az')->first();
        $aysel = User::where('email', 'aysel@taskflow.az')->first();
        $samir = User::where('email', 'samir@taskflow.az')->first();
        $rashad = User::where('email', 'rashad@taskflow.az')->first();
        $nigar = User::where('email', 'nigar@taskflow.az')->first();

        // Auth endpoint task-ına kommentlər
        $authTask = Task::where('title', 'Auth endpoint-lərinin implementasiyası')->first();
        if ($authTask) {
            Comment::create([
                'task_id' => $authTask->id,
                'user_id' => $samir->id,
                'body' => 'Sanctum token refresh mexanizmi əlavə etmək lazımdır. JWT ilə müqayisə etdim, Sanctum daha sadədir bizim case üçün.',
                'created_at' => now()->subHours(5),
            ]);
            Comment::create([
                'task_id' => $authTask->id,
                'user_id' => $elvin->id,
                'body' => 'Razıyam, Sanctum ilə davam edirik. Rate limiting də əlavə edək login endpoint-ə.',
                'created_at' => now()->subHours(4),
            ]);
            Comment::create([
                'task_id' => $authTask->id,
                'user_id' => $aysel->id,
                'body' => 'Frontend tərəfdə token-i localStorage-da saxlayırıq yoxsa httpOnly cookie? Cookie daha təhlükəsizdir.',
                'created_at' => now()->subHours(3),
            ]);
            Comment::create([
                'task_id' => $authTask->id,
                'user_id' => $elvin->id,
                'body' => 'httpOnly cookie ilə gedək. CSRF protection da aktiv olacaq.',
                'created_at' => now()->subHours(2),
            ]);
        }

        // Dashboard charts task-ına kommentlər
        $chartTask = Task::where('title', 'Dashboard chartların qurulması')->first();
        if ($chartTask) {
            Comment::create([
                'task_id' => $chartTask->id,
                'user_id' => $nigar->id,
                'body' => 'Recharts yaxşı işləyir amma bundle size böyükdür. Chart.js alternativini nəzərdən keçirək?',
                'created_at' => now()->subHours(8),
            ]);
            Comment::create([
                'task_id' => $chartTask->id,
                'user_id' => $aysel->id,
                'body' => 'Recharts ilə davam edirik, React ilə inteqrasiyası daha rahatdır. Lazy loading ilə bundle size-ı azaldarıq.',
                'created_at' => now()->subHours(6),
            ]);
        }

        // Database optimization task-ına kommentlər
        $dbTask = Task::where('title', 'Database schema optimizasiyası')->first();
        if ($dbTask) {
            Comment::create([
                'task_id' => $dbTask->id,
                'user_id' => $samir->id,
                'body' => 'tasks cədvəlində composite index əlavə etdim: (project_id, status, position). Query vaxtı 340ms-dən 12ms-ə düşdü.',
                'created_at' => now()->subHours(10),
            ]);
            Comment::create([
                'task_id' => $dbTask->id,
                'user_id' => $elvin->id,
                'body' => 'Əla nəticədir! activity_logs cədvəlinə də index lazımdır, 100k+ row olduqda yavaşlayacaq.',
                'created_at' => now()->subHours(7),
            ]);
        }

        // User profil task-ına komment
        $profileTask = Task::where('title', 'User profil səhifəsi')->first();
        if ($profileTask) {
            Comment::create([
                'task_id' => $profileTask->id,
                'user_id' => $rashad->id,
                'body' => 'Avatar upload üçün S3 bucket qurdum. Max 2MB, yalnız jpg/png qəbul edir. PR açıq, review gözləyir.',
                'created_at' => now()->subHours(12),
            ]);
        }

        // Stripe task-ına kommentlər
        $stripeTask = Task::where('title', 'Stripe payment inteqrasiyası')->first();
        if ($stripeTask) {
            Comment::create([
                'task_id' => $stripeTask->id,
                'user_id' => $elvin->id,
                'body' => 'Stripe Checkout Session istifadə edəcəyik. Subscription model: Free, Pro ($29/ay), Enterprise ($99/ay).',
                'created_at' => now()->subDays(2),
            ]);
            Comment::create([
                'task_id' => $stripeTask->id,
                'user_id' => $samir->id,
                'body' => 'Webhook endpoint hazırdır. payment_intent.succeeded və customer.subscription.updated event-lərini handle edirik.',
                'created_at' => now()->subDays(1),
            ]);
        }
    }
}
