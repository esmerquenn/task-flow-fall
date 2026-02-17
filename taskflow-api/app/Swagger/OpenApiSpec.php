<?php

namespace App\Swagger;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: "TaskFlow API",
    version: "1.0.0",
    description: "Project Management SaaS API",
    contact: new OA\Contact(email: "admin@taskflow.com")
)]
#[OA\Server(
    url: "/api",
    description: "TaskFlow API Server"
)]
#[OA\SecurityScheme(
    securityScheme: "bearerAuth",
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description: "Enter token in format: Bearer {token}"
)]
#[OA\Tag(name: "Auth", description: "Authentication endpoints")]
#[OA\Tag(name: "Workspace", description: "Workspace management")]
#[OA\Tag(name: "Invite", description: "Workspace invitations and members")]
#[OA\Tag(name: "Project", description: "Project management")]
#[OA\Tag(name: "Task", description: "Task management (Kanban)")]
#[OA\Tag(name: "Comment", description: "Task comments")]
#[OA\Tag(name: "Activity", description: "Activity log")]
#[OA\Tag(name: "Dashboard", description: "Dashboard statistics and charts")]
class OpenApiSpec
{
    // This class serves as a container for OpenAPI attributes
}
