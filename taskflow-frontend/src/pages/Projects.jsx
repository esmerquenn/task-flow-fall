import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useProjects, useCreateProject, useDeleteProject } from "../api/hooks/useProjects";
import { useSpaces } from "../api/hooks/useSpaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Kanban, Trash2, Users, Folder, Layers } from "lucide-react";

const statusConfig = {
  active: { label: "Aktiv", className: "bg-green-100 text-green-700" },
  completed: { label: "Tamamlanmış", className: "bg-brand-100 text-brand-700" },
  archived: { label: "Arxivlənmiş", className: "bg-slate-100 text-slate-600" },
};

const projectColors = ["#B063FF", "#9F42FF", "#10b981", "#f59e0b", "#ef4444", "#C285FF", "#ec4899", "#14b8a6"];

export default function Projects() {
  const { workspace } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: projects, isLoading } = useProjects(workspace?.id);
  const { data: spaces } = useSpaces(workspace?.id);
  const createProject = useCreateProject(workspace?.id);
  const deleteProject = useDeleteProject(workspace?.id);

  const [newProject, setNewProject] = useState({ name: "", description: "", space_id: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filterSpaceId, setFilterSpaceId] = useState("all");

  // Handle URL space parameter
  useEffect(() => {
    const spaceId = searchParams.get("space");
    if (spaceId) {
      setNewProject((prev) => ({ ...prev, space_id: spaceId }));
      setDialogOpen(true);
      // Clear the URL parameter
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  async function handleCreate() {
    if (!newProject.name.trim()) return;
    try {
      const projectData = {
        name: newProject.name,
        description: newProject.description,
        space_id: newProject.space_id || null,
      };
      await createProject.mutateAsync(projectData);
      setNewProject({ name: "", description: "", space_id: "" });
      setDialogOpen(false);
      toast.success("Proyekt yaradıldı");
    } catch (err) {
      console.error(err);
      toast.error("Proyekt yaradıla bilmədi");
    }
  }

  // Filter projects by space
  const filteredProjects = projects?.filter((project) => {
    if (filterSpaceId === "all") return true;
    if (filterSpaceId === "none") return !project.space_id;
    return project.space_id === parseInt(filterSpaceId);
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-7">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-1">{filteredProjects?.length || 0} proyekt</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Space Filter */}
          <Select value={filterSpaceId} onValueChange={setFilterSpaceId}>
            <SelectTrigger className="w-[180px]">
              <Layers size={14} className="mr-2 text-slate-400" />
              <SelectValue placeholder="Bütün space-lər" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Bütün space-lər</SelectItem>
              <SelectItem value="none">Space-siz</SelectItem>
              {spaces?.map((space) => (
                <SelectItem key={space.id} value={String(space.id)}>
                  <div className="flex items-center gap-2">
                    <Folder size={14} />
                    {space.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={16} className="mr-2" /> Yeni Proyekt
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Yeni Proyekt Yarat</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="projectName">Proyekt adı</Label>
                  <Input
                    id="projectName"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                    placeholder="Website Redesign"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projectSpace">Space</Label>
                  <Select
                    value={newProject.space_id}
                    onValueChange={(value) => setNewProject({ ...newProject, space_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Space seçin (istəyə bağlı)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Space-siz</SelectItem>
                      {spaces?.map((space) => (
                        <SelectItem key={space.id} value={String(space.id)}>
                          <div className="flex items-center gap-2">
                            <Folder size={14} />
                            {space.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projectDesc">Təsvir</Label>
                  <textarea
                    id="projectDesc"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    placeholder="Proyekt haqqında qısa məlumat..."
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-white text-sm min-h-24 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 resize-none"
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Ləğv et</Button>
                </DialogClose>
                <Button onClick={handleCreate} disabled={createProject.isPending}>
                  {createProject.isPending ? "Yaradılır..." : "Yarat"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-3 gap-4">
        {filteredProjects?.map((project, index) => {
          const color = projectColors[index % projectColors.length];
          const progress = project.tasks_count > 0 ? Math.round((project.completed_tasks_count / project.tasks_count) * 100) : 0;

          return (
            <Card
              key={project.id}
              className="group hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
            >
              <CardContent className="pt-5">
                {/* Space Badge */}
                {project.space && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
                    <Folder size={12} />
                    <span>{project.space.name}</span>
                  </div>
                )}
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
                    <h3 className="font-semibold text-slate-900 text-sm">{project.name}</h3>
                  </div>
                  <Badge variant="secondary" className={statusConfig[project.status]?.className}>
                    {statusConfig[project.status]?.label}
                  </Badge>
                </div>

                {/* Description */}
                {project.description && <p className="text-xs text-slate-500 mb-4 line-clamp-2">{project.description}</p>}

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                    <span>
                      {project.completed_tasks_count}/{project.tasks_count} task
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${progress}%`, background: color }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Users size={13} />
                    <span>{project.creator?.name}</span>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link to={`/projects/${project.id}/kanban`}>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Kanban size={14} />
                      </Button>
                    </Link>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600">
                          <Trash2 size={14} />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Proyekti silmək istəyirsiniz?</AlertDialogTitle>
                          <AlertDialogDescription>
                            "{project.name}" proyekti və bütün taskları silinəcək. Bu əməliyyat geri qaytarıla bilməz.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Ləğv et</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => {
                              deleteProject.mutate(project.id, {
                                onSuccess: () => toast.success("Proyekt silindi"),
                                onError: () => toast.error("Xəta baş verdi"),
                              });
                            }}
                            className="bg-red-500 hover:bg-red-600"
                          >
                            Sil
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredProjects?.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
            <Kanban size={24} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">
            {filterSpaceId !== "all" ? "Bu space-də proyekt yoxdur" : "Hələ proyekt yoxdur"}
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            {filterSpaceId !== "all" ? "Bu space-ə yeni proyekt əlavə edin" : "İlk proyektinizi yaradın"}
          </p>
        </div>
      )}
    </div>
  );
}
