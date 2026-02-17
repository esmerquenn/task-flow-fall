<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use \App\Http\Controllers\InviteController;
use \App\Http\Controllers\WorkspaceController;
use \App\Http\Controllers\Auth\LogoutController;
use \App\Http\Controllers\Auth\LoginController;
use \App\Http\Controllers\Auth\RegisterController;
use \App\Http\Controllers\Auth\MeController;

////////////////////////////////////////////////////

use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\ColumnController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SpaceController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');



// Public routes
Route::post('/register', RegisterController::class);
Route::post('/login', LoginController::class);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', MeController::class);
    Route::post('/logout', LogoutController::class);

    // Workspace
    Route::get('/workspaces', [WorkspaceController::class, 'index']);
    Route::post('/workspaces', [WorkspaceController::class, 'store']);
    Route::get('/workspaces/{workspace}', [WorkspaceController::class, 'show']);
    Route::put('/workspaces/{workspace}', [WorkspaceController::class, 'update']);

    // Invite
    Route::post('/workspaces/{workspace}/invite', [InviteController::class, 'invite']);
    Route::get('/workspaces/{workspace}/members', [InviteController::class, 'members']);
    Route::put('/workspaces/{workspace}/members/{user}', [InviteController::class, 'updateRole']);
    Route::delete('/workspaces/{workspace}/members/{user}', [InviteController::class, 'removeMember']);

    // Spaces
    Route::get('/workspaces/{workspace}/spaces', [SpaceController::class, 'index']);
    Route::post('/workspaces/{workspace}/spaces', [SpaceController::class, 'store']);
    Route::put('/spaces/{space}', [SpaceController::class, 'update']);
    Route::delete('/spaces/{space}', [SpaceController::class, 'destroy']);
    Route::patch('/workspaces/{workspace}/spaces/reorder', [SpaceController::class, 'reorder']);

    // Projects
    Route::get('/workspaces/{workspace}/projects', [ProjectController::class, 'index']);
    Route::post('/workspaces/{workspace}/projects', [ProjectController::class, 'store']);
    Route::get('/workspaces/{workspace}/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/workspaces/{workspace}/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/workspaces/{workspace}/projects/{project}', [ProjectController::class, 'destroy']);

    // Columns
    Route::get('/projects/{project}/columns', [ColumnController::class, 'index']);
    Route::post('/projects/{project}/columns', [ColumnController::class, 'store']);
    Route::put('/columns/{column}', [ColumnController::class, 'update']);
    Route::delete('/columns/{column}', [ColumnController::class, 'destroy']);
    Route::patch('/projects/{project}/columns/reorder', [ColumnController::class, 'reorder']);

    // Tasks
    Route::get('/projects/{project}/tasks', [TaskController::class, 'index']);
    Route::post('/projects/{project}/tasks', [TaskController::class, 'store']);
    Route::get('/tasks/{task}', [TaskController::class, 'show']);
    Route::put('/tasks/{task}', [TaskController::class, 'update']);
    Route::patch('/tasks/{task}/move', [TaskController::class, 'move']);
    Route::patch('/tasks/reorder', [TaskController::class, 'reorder']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);

    // Comments
    Route::get('/tasks/{task}/comments', [CommentController::class, 'index']);
    Route::post('/tasks/{task}/comments', [CommentController::class, 'store']);
    Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);

    // Activity Log
    Route::get('/workspaces/{workspace}/activities', [ActivityLogController::class, 'index']);

    // Dashboard
    Route::get('/workspaces/{workspace}/dashboard', [DashboardController::class, 'index']);
    Route::get('/workspaces/{workspace}/dashboard/stats', [DashboardController::class, 'stats']);
});

// Invite accept (token ilə, login olmadan da işləyir)
Route::post('/invite/accept', [InviteController::class, 'accept']);
