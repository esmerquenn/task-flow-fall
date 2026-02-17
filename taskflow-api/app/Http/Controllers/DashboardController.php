<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Column;
use App\Models\Project;
use App\Models\Task;
use App\Models\Workspace;
use App\Traits\WorkspaceAuthorization;
use Illuminate\Support\Facades\DB;
use OpenApi\Attributes as OA;

class DashboardController extends Controller
{
    use WorkspaceAuthorization;

    #[OA\Get(
        path: "/workspaces/{workspace}/dashboard",
        summary: "Dashboard məlumatları (tam)",
        description: "Stats, chartlar, overdue tasklar, aktivlik, team performance və project progress",
        tags: ["Dashboard"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Dashboard məlumatları",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(property: "stats", type: "object", description: "Stat kartları"),
                        new OA\Property(property: "column_chart", type: "array", items: new OA\Items(type: "object"), description: "Pie chart data"),
                        new OA\Property(property: "weekly_activity", type: "array", items: new OA\Items(type: "object"), description: "Son 7 gün aktivlik"),
                        new OA\Property(property: "monthly_chart", type: "array", items: new OA\Items(type: "object"), description: "Son 6 ay chart"),
                        new OA\Property(property: "overdue_tasks", type: "array", items: new OA\Items(type: "object"), description: "Gecikmiş tasklar"),
                        new OA\Property(property: "recent_activity", type: "array", items: new OA\Items(type: "object"), description: "Son aktivlik"),
                        new OA\Property(property: "team_performance", type: "array", items: new OA\Items(type: "object"), description: "Komanda performansı"),
                        new OA\Property(property: "project_progress", type: "array", items: new OA\Items(type: "object"), description: "Proyekt progressi")
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function index($workspaceId)
    {
        $this->getWorkspace($workspaceId);

        return response()->json([
            'stats' => $this->getStats($workspaceId),
            'column_chart' => $this->getColumnChart($workspaceId),
            'weekly_activity' => $this->getWeeklyActivity($workspaceId),
            'monthly_chart' => $this->getMonthlyChart($workspaceId),
            'overdue_tasks' => $this->getOverdueTasks($workspaceId),
            'recent_activity' => $this->getRecentActivity($workspaceId),
            'team_performance' => $this->getTeamPerformance($workspaceId),
            'project_progress' => $this->getProjectProgress($workspaceId),
        ]);
    }

    #[OA\Get(
        path: "/workspaces/{workspace}/dashboard/stats",
        summary: "Dashboard statistikaları",
        description: "Yalnız stat kartları: aktiv proyekt, ümumi task, tamamlanmış, overdue",
        tags: ["Dashboard"],
        security: [["bearerAuth" => []]],
        parameters: [
            new OA\Parameter(name: "workspace", in: "path", required: true, description: "Workspace ID")
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: "Statistikalar",
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: "active_projects",
                            type: "object",
                            properties: [
                                new OA\Property(property: "value", type: "integer", example: 5),
                                new OA\Property(property: "change", type: "integer", example: 2),
                                new OA\Property(property: "change_type", type: "string", example: "up")
                            ]
                        ),
                        new OA\Property(
                            property: "total_tasks",
                            type: "object",
                            properties: [
                                new OA\Property(property: "value", type: "integer", example: 45),
                                new OA\Property(property: "change", type: "integer", example: 8),
                                new OA\Property(property: "change_type", type: "string", example: "up")
                            ]
                        ),
                        new OA\Property(
                            property: "completed_tasks",
                            type: "object",
                            properties: [
                                new OA\Property(property: "value", type: "integer", example: 32),
                                new OA\Property(property: "change", type: "integer", example: 5),
                                new OA\Property(property: "change_type", type: "string", example: "up")
                            ]
                        ),
                        new OA\Property(
                            property: "overdue_tasks",
                            type: "object",
                            properties: [
                                new OA\Property(property: "value", type: "integer", example: 3),
                                new OA\Property(property: "change", type: "integer", example: 1),
                                new OA\Property(property: "change_type", type: "string", example: "down")
                            ]
                        )
                    ]
                )
            ),
            new OA\Response(response: 401, description: "Unauthorized"),
            new OA\Response(response: 403, description: "Forbidden")
        ]
    )]
    public function stats($workspaceId)
    {
        $this->getWorkspace($workspaceId);

        return response()->json($this->getStats($workspaceId));
    }

    // ===== PRIVATE METHODS =====

    /**
     * Get final column IDs for a workspace
     */
    private function getFinalColumnIds($workspaceId)
    {
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');
        return Column::whereIn('project_id', $projectIds)->where('is_final', true)->pluck('id');
    }

    /**
     * Get non-final column IDs for a workspace
     */
    private function getNonFinalColumnIds($workspaceId)
    {
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');
        return Column::whereIn('project_id', $projectIds)->where('is_final', false)->pluck('id');
    }

    /**
     * Stat kartları: aktiv proyekt, ümumi task, tamamlanmış, overdue
     */
    private function getStats($workspaceId)
    {
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');
        $finalColumnIds = $this->getFinalColumnIds($workspaceId);
        $nonFinalColumnIds = $this->getNonFinalColumnIds($workspaceId);

        $totalTasks = Task::whereIn('project_id', $projectIds)->count();
        $completedTasks = Task::whereIn('column_id', $finalColumnIds)->count();
        $overdueTasks = Task::whereIn('column_id', $nonFinalColumnIds)
            ->whereNotNull('deadline')
            ->where('deadline', '<', now())
            ->count();
        $activeProjects = Project::where('workspace_id', $workspaceId)
            ->where('status', 'active')
            ->count();

        // Bu həftə dəyişikliklər
        $startOfWeek = now()->startOfWeek();

        $tasksThisWeek = Task::whereIn('project_id', $projectIds)
            ->where('created_at', '>=', $startOfWeek)
            ->count();
        $completedThisWeek = Task::whereIn('column_id', $finalColumnIds)
            ->where('updated_at', '>=', $startOfWeek)
            ->count();
        $overdueThisWeek = Task::whereIn('column_id', $nonFinalColumnIds)
            ->whereNotNull('deadline')
            ->where('deadline', '<', now())
            ->where('deadline', '>=', $startOfWeek)
            ->count();
        $projectsThisWeek = Project::where('workspace_id', $workspaceId)
            ->where('created_at', '>=', $startOfWeek)
            ->count();

        return [
            'active_projects' => [
                'value' => $activeProjects,
                'change' => $projectsThisWeek,
                'change_type' => 'up',
            ],
            'total_tasks' => [
                'value' => $totalTasks,
                'change' => $tasksThisWeek,
                'change_type' => 'up',
            ],
            'completed_tasks' => [
                'value' => $completedTasks,
                'change' => $completedThisWeek,
                'change_type' => 'up',
            ],
            'overdue_tasks' => [
                'value' => $overdueTasks,
                'change' => $overdueThisWeek,
                'change_type' => $overdueThisWeek > 0 ? 'down' : 'up',
            ],
        ];
    }

    /**
     * Pie chart: task-ların sütunlara görə paylanması
     */
    private function getColumnChart($workspaceId)
    {
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');

        return Column::whereIn('project_id', $projectIds)
            ->withCount('tasks')
            ->get()
            ->groupBy('title')
            ->map(function ($columns, $title) {
                $totalTasks = $columns->sum('tasks_count');
                $color = $columns->first()->color;

                return [
                    'name' => $title,
                    'value' => $totalTasks,
                    'color' => $color,
                ];
            })
            ->values();
    }

    /**
     * Bar chart: həftəlik aktivlik (son 7 gün)
     */
    private function getWeeklyActivity($workspaceId)
    {
        $days = collect();

        for ($i = 6; $i >= 0; $i--) {
            $date = now()->subDays($i);
            $dayName = $date->format('D');

            $count = ActivityLog::where('workspace_id', $workspaceId)
                ->whereDate('created_at', $date->toDateString())
                ->count();

            $days->push([
                'day' => $dayName,
                'date' => $date->toDateString(),
                'tasks' => $count,
            ]);
        }

        return $days;
    }

    /**
     * Line chart: aylıq task yaradılma vs tamamlanma (son 6 ay)
     */
    private function getMonthlyChart($workspaceId)
    {
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');
        $finalColumnIds = $this->getFinalColumnIds($workspaceId);
        $months = collect();

        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthStart = $date->copy()->startOfMonth();
            $monthEnd = $date->copy()->endOfMonth();

            $created = Task::whereIn('project_id', $projectIds)
                ->whereBetween('created_at', [$monthStart, $monthEnd])
                ->count();

            $completed = Task::whereIn('column_id', $finalColumnIds)
                ->whereBetween('updated_at', [$monthStart, $monthEnd])
                ->count();

            $months->push([
                'month' => $date->format('M'),
                'created' => $created,
                'completed' => $completed,
            ]);
        }

        return $months;
    }

    /**
     * Overdue tasklar siyahısı
     */
    private function getOverdueTasks($workspaceId)
    {
        $nonFinalColumnIds = $this->getNonFinalColumnIds($workspaceId);

        return Task::whereIn('column_id', $nonFinalColumnIds)
            ->whereNotNull('deadline')
            ->where('deadline', '<', now())
            ->with(['assignees:id,name', 'project:id,name', 'column:id,title,color'])
            ->orderBy('deadline', 'asc')
            ->limit(10)
            ->get()
            ->map(function ($task) {
                return [
                    'id' => $task->id,
                    'title' => $task->title,
                    'priority' => $task->priority,
                    'deadline' => $task->deadline->format('Y-m-d'),
                    'days_overdue' => $task->deadline->diffInDays(now()),
                    'assignees' => $task->assignees->pluck('name')->toArray(),
                    'project' => $task->project->name,
                    'column' => $task->column->title,
                ];
            });
    }

    /**
     * Son aktivlik feed-i
     */
    private function getRecentActivity($workspaceId)
    {
        return ActivityLog::where('workspace_id', $workspaceId)
            ->with('user:id,name')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get()
            ->map(function ($log) {
                $actionLabels = [
                    'created' => 'yaratdı',
                    'updated' => 'yenilədi',
                    'deleted' => 'sildi',
                    'moved' => 'köçürdü',
                    'completed' => 'tamamladı',
                    'commented' => 'komment yazdı',
                ];

                $iconMap = [
                    'created' => 'plus',
                    'updated' => 'edit',
                    'deleted' => 'trash',
                    'moved' => 'move',
                    'completed' => 'check',
                    'commented' => 'message',
                ];

                $colorMap = [
                    'created' => '#3b82f6',
                    'updated' => '#8b5cf6',
                    'deleted' => '#ef4444',
                    'moved' => '#f59e0b',
                    'completed' => '#10b981',
                    'commented' => '#6366f1',
                ];

                return [
                    'id' => $log->id,
                    'user' => $log->user->name,
                    'action' => $actionLabels[$log->action] ?? $log->action,
                    'action_key' => $log->action,
                    'icon' => $iconMap[$log->action] ?? 'activity',
                    'color' => $colorMap[$log->action] ?? '#94a3b8',
                    'target' => $log->properties['title'] ?? $log->properties['name'] ?? '',
                    'project' => $log->properties['project'] ?? '',
                    'extra' => $log->properties,
                    'time' => $log->created_at->diffForHumans(),
                    'timestamp' => $log->created_at->toIso8601String(),
                ];
            });
    }

    /**
     * Komanda performansı: hər üzvün task statistikası
     */
    private function getTeamPerformance($workspaceId)
    {
        $workspace = Workspace::findOrFail($workspaceId);
        $projectIds = Project::where('workspace_id', $workspaceId)->pluck('id');
        $finalColumnIds = $this->getFinalColumnIds($workspaceId);
        $nonFinalColumnIds = $this->getNonFinalColumnIds($workspaceId);

        return $workspace->members()
            ->withPivot('role')
            ->get()
            ->map(function ($member) use ($projectIds, $finalColumnIds, $nonFinalColumnIds) {
                // Using task_user pivot table for assignees
                $memberTaskIds = DB::table('task_user')
                    ->where('user_id', $member->id)
                    ->pluck('task_id');

                $totalTasks = Task::whereIn('id', $memberTaskIds)
                    ->whereIn('project_id', $projectIds)
                    ->count();

                $completedTasks = Task::whereIn('id', $memberTaskIds)
                    ->whereIn('column_id', $finalColumnIds)
                    ->count();

                $inProgressTasks = Task::whereIn('id', $memberTaskIds)
                    ->whereIn('column_id', $nonFinalColumnIds)
                    ->count();

                $overdueTasks = Task::whereIn('id', $memberTaskIds)
                    ->whereIn('column_id', $nonFinalColumnIds)
                    ->whereNotNull('deadline')
                    ->where('deadline', '<', now())
                    ->count();

                return [
                    'id' => $member->id,
                    'name' => $member->name,
                    'email' => $member->email,
                    'role' => $member->pivot->role,
                    'avatar' => strtoupper(substr($member->name, 0, 1)),
                    'total_tasks' => $totalTasks,
                    'completed_tasks' => $completedTasks,
                    'in_progress_tasks' => $inProgressTasks,
                    'overdue_tasks' => $overdueTasks,
                    'completion_rate' => $totalTasks > 0
                        ? round(($completedTasks / $totalTasks) * 100)
                        : 0,
                ];
            })
            ->sortByDesc('completion_rate')
            ->values();
    }

    /**
     * Proyekt progress: hər proyektin tamamlanma faizi
     */
    private function getProjectProgress($workspaceId)
    {
        return Project::where('workspace_id', $workspaceId)
            ->with(['columns' => function ($q) {
                $q->withCount('tasks');
            }, 'creator:id,name'])
            ->withCount('tasks')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($project) {
                $colors = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#6366f1', '#ef4444'];

                $completedTasks = $project->columns
                    ->where('is_final', true)
                    ->sum('tasks_count');

                $columnBreakdown = $project->columns->map(function ($col) {
                    return [
                        'title' => $col->title,
                        'color' => $col->color,
                        'count' => $col->tasks_count,
                        'is_final' => $col->is_final,
                    ];
                });

                return [
                    'id' => $project->id,
                    'name' => $project->name,
                    'status' => $project->status,
                    'color' => $colors[$project->id % count($colors)],
                    'created_by' => $project->creator->name,
                    'total_tasks' => $project->tasks_count,
                    'completed_tasks' => $completedTasks,
                    'columns' => $columnBreakdown,
                    'completion_rate' => $project->tasks_count > 0
                        ? round(($completedTasks / $project->tasks_count) * 100)
                        : 0,
                ];
            });
    }
}
