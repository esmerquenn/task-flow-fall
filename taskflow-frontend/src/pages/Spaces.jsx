import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSpaces, useCreateSpace, useUpdateSpace, useDeleteSpace } from "../api/hooks/useSpaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Folder, MoreHorizontal, Pencil, Trash2, FolderOpen, Hash } from "lucide-react";

export default function Spaces() {
  const { workspace } = useAuth();
  const navigate = useNavigate();
  const { data: spaces, isLoading } = useSpaces(workspace?.id);
  const createSpace = useCreateSpace(workspace?.id);
  const updateSpace = useUpdateSpace();
  const deleteSpace = useDeleteSpace();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState(null);
  const [spaceName, setSpaceName] = useState("");

  const handleCreate = async () => {
    if (!spaceName.trim()) return;
    try {
      await createSpace.mutateAsync({ name: spaceName.trim() });
      setSpaceName("");
      setCreateDialogOpen(false);
      toast.success("Space yaradıldı");
    } catch (err) {
      toast.error("Space yaradıla bilmədi");
    }
  };

  const handleEdit = async () => {
    if (!spaceName.trim() || !selectedSpace) return;
    try {
      await updateSpace.mutateAsync({ spaceId: selectedSpace.id, name: spaceName.trim() });
      setSpaceName("");
      setSelectedSpace(null);
      setEditDialogOpen(false);
      toast.success("Space yeniləndi");
    } catch (err) {
      toast.error("Space yenilənə bilmədi");
    }
  };

  const handleDelete = async () => {
    if (!selectedSpace) return;
    try {
      await deleteSpace.mutateAsync(selectedSpace.id);
      setSelectedSpace(null);
      setDeleteDialogOpen(false);
      toast.success("Space silindi");
    } catch (err) {
      toast.error(err.response?.data?.message || "Space silinə bilmədi");
    }
  };

  const openEditDialog = (space) => {
    setSelectedSpace(space);
    setSpaceName(space.name);
    setEditDialogOpen(true);
  };

  const openDeleteDialog = (space) => {
    setSelectedSpace(space);
    setDeleteDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Spaces</h1>
          <p className="text-sm text-slate-500 mt-1">{spaces?.length || 0} space</p>
        </div>

        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus size={16} className="mr-2" /> Yeni Space
        </Button>
      </div>

      {/* Spaces Grid */}
      {spaces?.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-violet-100 flex items-center justify-center mx-auto mb-4">
            <Folder size={32} className="text-violet-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Hələ space yoxdur</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">Space-lər proyektlərinizi qruplaşdırmağa kömək edir</p>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus size={16} className="mr-2" /> İlk space-i yarat
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {spaces?.map((space) => (
            <Card
              key={space.id}
              className="group hover:shadow-lg hover:border-violet-200 transition-all duration-200 cursor-pointer"
              onClick={() => navigate(`/projects?space=${space.id}`)}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                    <FolderOpen size={24} className="text-white" />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreHorizontal size={16} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditDialog(space);
                        }}
                      >
                        <Pencil size={14} className="mr-2" />
                        Redaktə et
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          openDeleteDialog(space);
                        }}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2 size={14} className="mr-2" />
                        Sil
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <h3 className="font-semibold text-slate-900 text-lg mb-1">{space.name}</h3>
                <p className="text-sm text-slate-500 mb-4">
                  {space.projects_count || 0} proyekt
                </p>

                {/* Projects preview */}
                {space.projects?.length > 0 && (
                  <div className="space-y-1.5 pt-3 border-t border-slate-100">
                    {space.projects.slice(0, 3).map((project) => (
                      <div
                        key={project.id}
                        className="flex items-center gap-2 text-sm text-slate-600"
                      >
                        <Hash size={12} className="text-violet-400" />
                        <span className="truncate">{project.name}</span>
                      </div>
                    ))}
                    {space.projects.length > 3 && (
                      <p className="text-xs text-slate-400 pl-5">
                        +{space.projects.length - 3} daha
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Add new space card */}
          <Card
            className="border-dashed border-2 hover:border-violet-300 hover:bg-violet-50/50 transition-all duration-200 cursor-pointer"
            onClick={() => setCreateDialogOpen(true)}
          >
            <CardContent className="p-5 flex flex-col items-center justify-center h-full min-h-[200px]">
              <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center mb-3">
                <Plus size={24} className="text-violet-500" />
              </div>
              <p className="text-sm font-medium text-slate-600">Yeni Space</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Yeni Space Yarat</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="spaceName">Space adı</Label>
              <Input
                id="spaceName"
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                placeholder="Marketing, Development, Design..."
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onClick={() => setSpaceName("")}>
                Ləğv et
              </Button>
            </DialogClose>
            <Button onClick={handleCreate} disabled={createSpace.isPending || !spaceName.trim()}>
              {createSpace.isPending ? "Yaradılır..." : "Yarat"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Space-i Redaktə Et</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="editSpaceName">Space adı</Label>
              <Input
                id="editSpaceName"
                value={spaceName}
                onChange={(e) => setSpaceName(e.target.value)}
                placeholder="Space adı"
                onKeyDown={(e) => e.key === "Enter" && handleEdit()}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" onClick={() => setSpaceName("")}>
                Ləğv et
              </Button>
            </DialogClose>
            <Button onClick={handleEdit} disabled={updateSpace.isPending || !spaceName.trim()}>
              {updateSpace.isPending ? "Saxlanılır..." : "Saxla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Space-i silmək istəyirsiniz?</AlertDialogTitle>
            <AlertDialogDescription>
              "{selectedSpace?.name}" space-i silinəcək.
              {selectedSpace?.projects_count > 0 && (
                <span className="block mt-2 text-red-600 font-medium">
                  Bu space-də {selectedSpace.projects_count} proyekt var. Əvvəlcə proyektləri silin və ya başqa space-ə köçürün.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-500 hover:bg-red-600"
              disabled={deleteSpace.isPending}
            >
              {deleteSpace.isPending ? "Silinir..." : "Sil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
