import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useProject } from "../api/hooks/useProjects";
import {
  useColumns,
  useCreateTask,
  useMoveTask,
  useCreateColumn,
  useUpdateColumn,
  useDeleteColumn,
  useReorderColumns,
} from "../api/hooks/useTasks";
import { useTeamMembers } from "../api/hooks/useTeam";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { toast } from "sonner";
import TaskDetailModal from "../components/tasks/TaskDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Plus,
  ArrowLeft,
  MessageSquare,
  Calendar,
  GripVertical,
  MoreHorizontal,
  Pencil,
  Trash2,
  Check,
  GripHorizontal,
} from "lucide-react";

const priorityConfig = {
  low: { label: "Low", className: "bg-slate-100 text-slate-600" },
  medium: { label: "Medium", className: "bg-brand-100 text-brand-700" },
  high: { label: "High", className: "bg-orange-100 text-orange-700" },
  critical: { label: "Critical", className: "bg-red-100 text-red-700" },
};

const colorOptions = [
  { value: "#94a3b8", label: "Boz" },
  { value: "#B063FF", label: "Bənövşəyi" },
  { value: "#3b82f6", label: "Mavi" },
  { value: "#10b981", label: "Yaşıl" },
  { value: "#f59e0b", label: "Sarı" },
  { value: "#ef4444", label: "Qırmızı" },
  { value: "#ec4899", label: "Çəhrayı" },
  { value: "#6366f1", label: "İndiqo" },
];

export default function KanbanBoard() {
  const { projectId } = useParams();
  const { workspace } = useAuth();
  const { data: project } = useProject(workspace?.id, projectId);
  const { data: columns, isLoading } = useColumns(projectId);
  const createTask = useCreateTask(projectId);
  const moveTask = useMoveTask();
  const createColumn = useCreateColumn(projectId);
  const updateColumn = useUpdateColumn();
  const deleteColumn = useDeleteColumn();
  const reorderColumns = useReorderColumns(projectId);
  const { data: members } = useTeamMembers(workspace?.id);

  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [columnDialogOpen, setColumnDialogOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState(null);
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium",
    assignee_ids: [],
    deadline: "",
    column_id: null,
  });
  const [newColumn, setNewColumn] = useState({
    title: "",
    color: "#94a3b8",
    is_final: false,
  });
  const [localColumns, setLocalColumns] = useState(null);
  const displayColumns = localColumns || columns;

  // Convert members to options for MultiSelect
  const memberOptions =
    members?.map((m) => ({
      value: m.id,
      label: m.name,
    })) || [];

  async function handleCreateTask() {
    if (!newTask.title.trim()) return;
    try {
      await createTask.mutateAsync({
        ...newTask,
        assignee_ids: newTask.assignee_ids.length > 0 ? newTask.assignee_ids : null,
        deadline: newTask.deadline || null,
        column_id: newTask.column_id || null,
      });
      setNewTask({ title: "", description: "", priority: "medium", assignee_ids: [], deadline: "", column_id: null });
      setTaskDialogOpen(false);
      toast.success("Task yaradıldı");
    } catch {
      toast.error("Task yaradıla bilmədi");
    }
  }

  async function handleCreateColumn() {
    if (!newColumn.title.trim()) return;
    try {
      await createColumn.mutateAsync(newColumn);
      setNewColumn({ title: "", color: "#94a3b8", is_final: false });
      setColumnDialogOpen(false);
      toast.success("Sütun yaradıldı");
    } catch {
      toast.error("Sütun yaradıla bilmədi");
    }
  }

  async function handleUpdateColumn() {
    if (!editingColumn?.title.trim()) return;
    try {
      await updateColumn.mutateAsync({
        columnId: editingColumn.id,
        title: editingColumn.title,
        color: editingColumn.color,
        is_final: editingColumn.is_final,
      });
      setEditingColumn(null);
      toast.success("Sütun yeniləndi");
    } catch {
      toast.error("Sütun yenilənə bilmədi");
    }
  }

  async function handleDeleteColumn(columnId) {
    try {
      await deleteColumn.mutateAsync(columnId);
      toast.success("Sütun silindi");
    } catch (error) {
      toast.error(error.response?.data?.message || "Sütun silinə bilmədi");
    }
  }

  function handleDragEnd(result) {
    const { source, destination, draggableId, type } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    // Column reordering
    if (type === "COLUMN") {
      const updated = [...displayColumns];
      const [movedColumn] = updated.splice(source.index, 1);
      updated.splice(destination.index, 0, movedColumn);

      // Update positions
      const reorderedColumns = updated.map((col, index) => ({
        ...col,
        position: index,
      }));

      setLocalColumns(reorderedColumns);
      toast.success(`Sütun "${movedColumn.title}" yeri dəyişdirildi`);

      reorderColumns.mutate(
        reorderedColumns.map((col, index) => ({ id: col.id, position: index })),
        {
          onSettled: () => setLocalColumns(null),
          onError: () => toast.error("Sütun sırası dəyişə bilmədi"),
        },
      );
      return;
    }

    // Task reordering
    const taskId = parseInt(draggableId);
    const sourceColumnId = parseInt(source.droppableId);
    const destColumnId = parseInt(destination.droppableId);
    const newPosition = destination.index;

    // Create optimistic update
    const updated = displayColumns.map((col) => ({
      ...col,
      tasks: [...(col.tasks || [])],
    }));

    const sourceColIndex = updated.findIndex((c) => c.id === sourceColumnId);
    const destColIndex = updated.findIndex((c) => c.id === destColumnId);

    if (sourceColIndex === -1 || destColIndex === -1) return;

    const [movedTask] = updated[sourceColIndex].tasks.splice(source.index, 1);
    movedTask.column_id = destColumnId;
    updated[destColIndex].tasks.splice(destination.index, 0, movedTask);

    setLocalColumns(updated);

    const destColumn = columns.find((c) => c.id === destColumnId);
    toast.success(`Task "${movedTask.title}" → ${destColumn?.title}`);

    moveTask.mutate(
      { taskId, columnId: destColumnId, position: newPosition },
      {
        onSettled: () => setLocalColumns(null),
        onError: () => toast.error("Task köçürülə bilmədi"),
      },
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Link to="/projects">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft size={16} />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{project?.name || "Kanban Board"}</h1>
            <p className="text-sm text-slate-500 mt-0.5">{project?.description}</p>
          </div>
        </div>

        <div className="flex gap-2">
          {/* New Column Dialog */}
          <Dialog open={columnDialogOpen} onOpenChange={setColumnDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus size={16} className="mr-2" /> Sütun
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Yeni Sütun</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Ad</Label>
                  <Input
                    value={newColumn.title}
                    onChange={(e) => setNewColumn({ ...newColumn, title: e.target.value })}
                    placeholder="Sütun adı..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rəng</Label>
                  <div className="flex gap-2 flex-wrap">
                    {colorOptions.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setNewColumn({ ...newColumn, color: color.value })}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${
                          newColumn.color === color.value ? "border-slate-900 scale-110" : "border-transparent"
                        }`}
                        style={{ background: color.value }}
                        title={color.label}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_final"
                    checked={newColumn.is_final}
                    onChange={(e) => setNewColumn({ ...newColumn, is_final: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300"
                  />
                  <Label htmlFor="is_final" className="cursor-pointer">
                    Tamamlanmış sütun (Done)
                  </Label>
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Ləğv et</Button>
                </DialogClose>
                <Button onClick={handleCreateColumn} disabled={createColumn.isPending}>
                  {createColumn.isPending ? "Yaradılır..." : "Yarat"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* New Task Dialog */}
          <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={16} className="mr-2" /> Yeni Task
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Yeni Task Yarat</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Başlıq</Label>
                  <Input
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="Task başlığı..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Təsvir</Label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Task haqqında..."
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-white text-sm min-h-20 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Sütun</Label>
                    <Select
                      value={newTask.column_id ? String(newTask.column_id) : ""}
                      onValueChange={(val) => setNewTask({ ...newTask, column_id: val ? parseInt(val) : null })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Seçin" />
                      </SelectTrigger>
                      <SelectContent>
                        {columns?.map((col) => (
                          <SelectItem key={col.id} value={String(col.id)}>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                              {col.title}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 ">
                    <Label>Prioritet</Label>
                    <Select value={newTask.priority} onValueChange={(val) => setNewTask({ ...newTask, priority: val })}>
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Deadline</Label>
                  <Input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Assign et (çoxlu seçim)</Label>
                  <MultiSelect
                    options={memberOptions}
                    selected={newTask.assignee_ids}
                    onChange={(ids) => setNewTask({ ...newTask, assignee_ids: ids })}
                    placeholder="Üzvləri seçin..."
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Ləğv et</Button>
                </DialogClose>
                <Button onClick={handleCreateTask} disabled={createTask.isPending}>
                  {createTask.isPending ? "Yaradılır..." : "Yarat"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Column Dialog */}
      <Dialog open={!!editingColumn} onOpenChange={(open) => !open && setEditingColumn(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sütunu Redaktə Et</DialogTitle>
          </DialogHeader>
          {editingColumn && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Ad</Label>
                <Input
                  value={editingColumn.title}
                  onChange={(e) => setEditingColumn({ ...editingColumn, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Rəng</Label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      onClick={() => setEditingColumn({ ...editingColumn, color: color.value })}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        editingColumn.color === color.value ? "border-slate-900 scale-110" : "border-transparent"
                      }`}
                      style={{ background: color.value }}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edit_is_final"
                  checked={editingColumn.is_final}
                  onChange={(e) => setEditingColumn({ ...editingColumn, is_final: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300"
                />
                <Label htmlFor="edit_is_final" className="cursor-pointer">
                  Tamamlanmış sütun (Done)
                </Label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingColumn(null)}>
              Ləğv et
            </Button>
            <Button onClick={handleUpdateColumn} disabled={updateColumn.isPending}>
              {updateColumn.isPending ? "Saxlanılır..." : "Saxla"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Kanban Board with Draggable Columns */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="board" type="COLUMN" direction="horizontal">
          {(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="flex gap-4 flex-1 min-h-0 overflow-x-auto pb-4">
              {displayColumns?.map((col, colIndex) => (
                <Draggable key={col.id} draggableId={`column-${col.id}`} index={colIndex}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      className={`bg-[#fefefe] rounded-2xl p-3 flex flex-col min-h-0 w-[300px] flex-shrink-0 ${
                        snapshot.isDragging ? "shadow-xl ring-2 ring-brand-300" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3 px-1">
                        <div className="flex items-center gap-2">
                          {/* Column drag handle */}
                          <div {...provided.dragHandleProps} className="text-slate-300 hover:text-slate-500 cursor-grab">
                            <GripHorizontal size={14} />
                          </div>
                          <div className="w-2 h-2 rounded-full" style={{ background: col.color }} />
                          <span className="text-sm font-semibold text-slate-700">{col.title}</span>
                          {col.is_final && <Check size={12} className="text-green-600" />}
                          <span className="text-xs bg-white text-slate-500 px-2 py-0.5 rounded-full font-medium">
                            {col.tasks?.length || 0}
                          </span>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6">
                              <MoreHorizontal size={14} />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => setEditingColumn(col)}>
                              <Pencil size={12} className="mr-2" /> Redaktə et
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDeleteColumn(col.id)} className="text-red-600">
                              <Trash2 size={12} className="mr-2" /> Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <Droppable droppableId={String(col.id)} type="TASK">
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`flex-1 space-y-2 overflow-auto rounded-xl p-1 transition-colors ${
                              snapshot.isDraggingOver ? "bg-brand-50/50" : ""
                            }`}
                          >
                            {col.tasks?.map((task, index) => (
                              <Draggable key={task.id} draggableId={String(task.id)} index={index}>
                                {(provided, snapshot) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    onClick={() => setSelectedTaskId(task.id)}
                                    className={`bg-white rounded-xl p-3.5 border border-slate-100 shadow-sm cursor-pointer transition-shadow ${
                                      snapshot.isDragging ? "shadow-lg ring-2 ring-brand-200" : "hover:shadow-md"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between mb-2">
                                      <div
                                        {...provided.dragHandleProps}
                                        className="text-slate-300 hover:text-slate-500 cursor-grab"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <GripVertical size={14} />
                                      </div>
                                      <Badge
                                        variant="secondary"
                                        className={`text-[10px] px-1.5 py-0 ${priorityConfig[task.priority]?.className}`}
                                      >
                                        {priorityConfig[task.priority]?.label}
                                      </Badge>
                                    </div>

                                    <p className="text-sm font-medium text-slate-900 mb-3 leading-snug">{task.title}</p>

                                    <div className="flex items-center justify-between">
                                      <div className="flex items-center gap-1">
                                        {/* Multiple assignees display */}
                                        {task.assignees && task.assignees.length > 0 ? (
                                          <div className="flex -space-x-2">
                                            {task.assignees.slice(0, 3).map((assignee) => (
                                              <div
                                                key={assignee.id}
                                                className="w-6 h-6 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-[10px] font-bold border-2 border-white"
                                                title={assignee.name}
                                              >
                                                {assignee.name.charAt(0)}
                                              </div>
                                            ))}
                                            {task.assignees.length > 3 && (
                                              <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold border-2 border-white">
                                                +{task.assignees.length - 3}
                                              </div>
                                            )}
                                          </div>
                                        ) : (
                                          <span className="text-xs text-slate-400">Assign olunmayıb</span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 text-slate-400">
                                        {task.comments_count > 0 && (
                                          <div className="flex items-center gap-0.5 text-xs">
                                            <MessageSquare size={11} />
                                            {task.comments_count}
                                          </div>
                                        )}
                                        {task.deadline && (
                                          <div className="flex items-center gap-0.5 text-xs">
                                            <Calendar size={11} />
                                            {new Date(task.deadline).toLocaleDateString("az-AZ", {
                                              day: "numeric",
                                              month: "short",
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Task Detail Modal */}
      <TaskDetailModal
        taskId={selectedTaskId}
        open={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        onDeleted={() => setSelectedTaskId(null)}
      />
    </div>
  );
}
