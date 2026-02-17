<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;
use App\Models\Project;
use App\Models\Column;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // First, create default columns for existing projects
        $projects = DB::table('projects')->get();

        $defaultColumns = [
            ['title' => 'To Do', 'color' => '#94a3b8', 'position' => 0],
            ['title' => 'In Progress', 'color' => '#B063FF', 'position' => 1],
            ['title' => 'Review', 'color' => '#f59e0b', 'position' => 2],
            ['title' => 'Done', 'color' => '#10b981', 'position' => 3],
        ];

        $statusToColumnMap = [];

        foreach ($projects as $project) {
            foreach ($defaultColumns as $col) {
                $columnId = DB::table('columns')->insertGetId([
                    'project_id' => $project->id,
                    'title' => $col['title'],
                    'color' => $col['color'],
                    'position' => $col['position'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // Map old status to new column_id
                $statusKey = match($col['title']) {
                    'To Do' => 'todo',
                    'In Progress' => 'in_progress',
                    'Review' => 'review',
                    'Done' => 'done',
                    default => 'todo',
                };
                $statusToColumnMap[$project->id][$statusKey] = $columnId;
            }
        }

        // Add column_id to tasks table
        Schema::table('tasks', function (Blueprint $table) {
            $table->foreignId('column_id')->nullable()->after('project_id')->constrained()->cascadeOnDelete();
        });

        // Migrate existing tasks to use column_id
        $tasks = DB::table('tasks')->get();
        foreach ($tasks as $task) {
            $columnId = $statusToColumnMap[$task->project_id][$task->status] ?? null;
            if ($columnId) {
                DB::table('tasks')->where('id', $task->id)->update(['column_id' => $columnId]);
            }
        }

        // Make column_id required and remove status
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropColumn('status');
        });

        // Make column_id non-nullable
        Schema::table('tasks', function (Blueprint $table) {
            $table->foreignId('column_id')->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->enum('status', ['todo', 'in_progress', 'review', 'done'])->default('todo')->after('description');
        });

        // We can't perfectly restore the status, but we can set default
        DB::table('tasks')->update(['status' => 'todo']);

        Schema::table('tasks', function (Blueprint $table) {
            $table->dropForeign(['column_id']);
            $table->dropColumn('column_id');
        });

        Schema::dropIfExists('columns');
    }
};
