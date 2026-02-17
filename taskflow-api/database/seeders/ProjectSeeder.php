<?php

namespace Database\Seeders;

use App\Models\Project;
use App\Models\Workspace;
use App\Models\User;
use Illuminate\Database\Seeder;

class ProjectSeeder extends Seeder
{
    public function run(): void
    {
        $workspace1 = Workspace::where('name', 'ABC Tech')->first();
        $elvin = User::where('email', 'elvin@taskflow.az')->first();
        $aysel = User::where('email', 'aysel@taskflow.az')->first();
        $samir = User::where('email', 'samir@taskflow.az')->first();

        // ABC Tech proyektləri
        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Website Redesign',
            'description' => 'Şirkətin korporativ saytının tam yenidən dizayn edilməsi. Responsive dizayn, SEO optimizasiyası və müasir UI/UX.',
            'status' => 'active',
            'created_by' => $elvin->id,
        ]);

        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Mobile App v2',
            'description' => 'Mobil tətbiqin ikinci versiyası. Push notification, offline mode və yeni UI.',
            'status' => 'active',
            'created_by' => $aysel->id,
        ]);

        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'API Integration',
            'description' => 'Üçüncü tərəf xidmətləri ilə API inteqrasiyası — payment gateway, SMS, email service.',
            'status' => 'active',
            'created_by' => $samir->id,
        ]);

        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Marketing Campaign',
            'description' => 'Q1 2026 rəqəmsal marketinq kampaniyası. Social media, Google Ads, content marketing.',
            'status' => 'active',
            'created_by' => $aysel->id,
        ]);

        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Database Migration',
            'description' => 'MySQL-dən PostgreSQL-ə miqrasiya. Data integrity yoxlaması və performance testləri.',
            'status' => 'completed',
            'created_by' => $elvin->id,
        ]);

        Project::create([
            'workspace_id' => $workspace1->id,
            'name' => 'Security Audit',
            'description' => 'Bütün sistemin təhlükəsizlik auditi. Penetration testing, vulnerability scan, compliance.',
            'status' => 'active',
            'created_by' => $elvin->id,
        ]);

        // XYZ Agency proyektləri
        $workspace2 = Workspace::where('name', 'XYZ Agency')->first();
        $kamran = User::where('email', 'kamran@taskflow.az')->first();

        Project::create([
            'workspace_id' => $workspace2->id,
            'name' => 'Client Portal',
            'description' => 'Müştərilər üçün self-service portal. Hesabat görüntüləmə, faktura ödəmə.',
            'status' => 'active',
            'created_by' => $kamran->id,
        ]);
    }
}
