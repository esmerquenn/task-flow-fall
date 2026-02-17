<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class WorkspaceSeeder extends Seeder
{
    public function run(): void
    {
        // ===== Workspace 1: ABC Tech =====
        $elvin = User::create([
            'name' => 'Elvin Mammadov',
            'email' => 'elvin@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $aysel = User::create([
            'name' => 'Aysel Huseynova',
            'email' => 'aysel@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $samir = User::create([
            'name' => 'Samir Aliyev',
            'email' => 'samir@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $rashad = User::create([
            'name' => 'Rashad Karimov',
            'email' => 'rashad@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $nigar = User::create([
            'name' => 'Nigar Hasanova',
            'email' => 'nigar@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $workspace1 = Workspace::create([
            'name' => 'ABC Tech',
            'owner_id' => $elvin->id,
        ]);

        // Üzvləri əlavə et
        $workspace1->members()->attach([
            $elvin->id => ['role' => 'admin'],
            $aysel->id => ['role' => 'manager'],
            $samir->id => ['role' => 'manager'],
            $rashad->id => ['role' => 'member'],
            $nigar->id => ['role' => 'member'],
        ]);

        // ===== Workspace 2: XYZ Agency =====
        $kamran = User::create([
            'name' => 'Kamran Orucov',
            'email' => 'kamran@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $leyla = User::create([
            'name' => 'Leyla Ismayilova',
            'email' => 'leyla@taskflow.az',
            'password' => Hash::make('password123'),
        ]);

        $workspace2 = Workspace::create([
            'name' => 'XYZ Agency',
            'owner_id' => $kamran->id,
        ]);

        $workspace2->members()->attach([
            $kamran->id => ['role' => 'admin'],
            $leyla->id => ['role' => 'manager'],
        ]);
    }
}
