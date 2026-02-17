import { useState } from "react";
import { useTask } from "../../api/hooks/useTasks";
import { useComments, useCreateComment, useDeleteComment } from "../../api/hooks/useComments";
import { useUpdateTask, useDeleteTask } from "../../api/hooks/useTasks";
import { useTeamMembers } from "../../api/hooks/useTeam";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MultiSelect } from "@/components/ui/multi-select";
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
import { Calendar, User, Flag, MessageSquare, Pencil, Trash2, Send, Clock, X } from "lucide-react";

const priorityConfig = {
  low: { label: "Low", className: "bg-slate-100 text-slate-600", color: "#94a3b8" },
  medium: { label: "Medium", className: "bg-brand-100 text-brand-700", color: "#B063FF" },
  high: { label: "High", className: "bg-orange-100 text-orange-700", color: "#f59e0b" },
  critical: { label: "Critical", className: "bg-red-100 text-red-700", color: "#ef4444" },
};

const statusConfig = {
  todo: { label: "To Do", className: "bg-slate-100 text-slate-600" },
  in_progress: { label: "In Progress", className: "bg-brand-100 text-brand-700" },
  review: { label: "Review", className: "bg-yellow-100 text-yellow-700" },
  done: { label: "Done", className: "bg-green-100 text-green-700" },
};

export default function TaskDetailModal({ taskId, open, onClose, onDeleted }) {
  const { workspace, user } = useAuth();
  const { data: task, isLoading: taskLoading } = useTask(open ? taskId : null);
  const { data: comments, isLoading: commentsLoading } = useComments(open ? taskId : null);
  const { data: members } = useTeamMembers(workspace?.id);
  const createComment = useCreateComment(taskId);
  const deleteComment = useDeleteComment();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [commentText, setCommentText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  // Convert members to options for MultiSelect
  const memberOptions = members?.map((m) => ({
    value: m.id,
    label: m.name,
  })) || [];

  function startEditing() {
    setEditForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      assignee_ids: task.assignees?.map((a) => a.id) || [],
      deadline: task.deadline ? task.deadline.split("T")[0] : "",
      status: task.status,
    });
    setIsEditing(true);
  }

  async function handleSave() {
    try {
      await updateTask.mutateAsync({
        taskId: task.id,
        title: editForm.title,
        description: editForm.description,
        priority: editForm.priority,
        assignee_ids: editForm.assignee_ids.length > 0 ? editForm.assignee_ids : null,
        deadline: editForm.deadline || null,
        status: editForm.status,
        project_id: task.project_id,
      });
      setIsEditing(false);
      toast.success("Task yeniləndi");
    } catch {
      toast.error("Xəta baş verdi");
    }
  }

  async function handleDelete() {
    try {
      await deleteTask.mutateAsync(task.id);
      toast.success("Task silindi");
      onDeleted?.();
      onClose();
    } catch {
      toast.error("Xəta baş verdi");
    }
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      await createComment.mutateAsync(commentText);
      setCommentText("");
      toast.success("Şərh əlavə edildi");
    } catch {
      toast.error("Xəta baş verdi");
    }
  }

  async function handleDeleteComment(commentId) {
    try {
      await deleteComment.mutateAsync(commentId);
      toast.success("Şərh silindi");
    } catch {
      toast.error("Xəta baş verdi");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) onClose();
      }}
    >
      <DialogContent className="sm:max-w-2xl max-h-[85vh] flex flex-col p-0">
        {taskLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-4 border-brand-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : task ? (
          <>
            {/* Header */}
            <div className="px-6 pt-6 pb-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <Input
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="text-lg font-bold"
                    />
                  ) : (
                    <DialogHeader>
                      <DialogTitle className="text-xl text-left">{task.title}</DialogTitle>
                    </DialogHeader>
                  )}

                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="secondary" className={statusConfig[task.status]?.className}>
                      {statusConfig[task.status]?.label}
                    </Badge>
                    <Badge variant="secondary" className={priorityConfig[task.priority]?.className}>
                      <Flag size={10} className="mr-1" />
                      {priorityConfig[task.priority]?.label}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {isEditing ? (
                    <>
                      <Button size="sm" onClick={handleSave} disabled={updateTask.isPending}>
                        {updateTask.isPending ? "Saxlanılır..." : "Saxla"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)}>
                        <X size={14} />
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={startEditing}>
                        <Pencil size={14} />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600">
                            <Trash2 size={14} />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Task-ı silmək istəyirsiniz?</AlertDialogTitle>
                            <AlertDialogDescription>
                              "{task.title}" silinəcək. Bu əməliyyat geri qaytarıla bilməz.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Ləğv et</AlertDialogCancel>
                            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
                              Sil
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Body — scrollable */}
            <div className="flex-1 overflow-auto px-6 py-4 space-y-6">
              {/* Details */}
              <div className="grid grid-cols-2 gap-4">
                {/* Assignees */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500 flex items-center gap-1.5">
                    <User size={12} /> Assign
                  </Label>
                  {isEditing ? (
                    <MultiSelect
                      options={memberOptions}
                      selected={editForm.assignee_ids}
                      onChange={(ids) => setEditForm({ ...editForm, assignee_ids: ids })}
                      placeholder="Üzvləri seçin..."
                    />
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      {task.assignees && task.assignees.length > 0 ? (
                        task.assignees.map((assignee) => (
                          <div key={assignee.id} className="flex items-center gap-1.5 bg-slate-100 rounded-full px-2 py-1">
                            <div className="w-5 h-5 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-[9px] font-bold">
                              {assignee.name.charAt(0)}
                            </div>
                            <span className="text-xs text-slate-700">{assignee.name}</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-sm text-slate-400">Assign olunmayıb</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Deadline */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Calendar size={12} /> Deadline
                  </Label>
                  {isEditing ? (
                    <Input
                      type="date"
                      value={editForm.deadline}
                      onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                      className="h-9"
                    />
                  ) : (
                    <span className="text-sm text-slate-700">
                      {task.deadline
                        ? new Date(task.deadline).toLocaleDateString("az-AZ", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "Təyin olunmayıb"}
                    </span>
                  )}
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Flag size={12} /> Prioritet
                  </Label>
                  {isEditing ? (
                    <Select value={editForm.priority} onValueChange={(val) => setEditForm({ ...editForm, priority: val })}>
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="secondary" className={priorityConfig[task.priority]?.className}>
                      {priorityConfig[task.priority]?.label}
                    </Badge>
                  )}
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock size={12} /> Status
                  </Label>
                  {isEditing ? (
                    <Select value={editForm.status} onValueChange={(val) => setEditForm({ ...editForm, status: val })}>
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="secondary" className={statusConfig[task.status]?.className}>
                      {statusConfig[task.status]?.label}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-500">Təsvir</Label>
                {isEditing ? (
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-md border border-slate-200 bg-white text-sm min-h-24 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-400/20 resize-none"
                  />
                ) : (
                  <p className="text-sm text-slate-700 leading-relaxed">{task.description || "Təsvir yoxdur"}</p>
                )}
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <span>Yaradan: {task.creator?.name}</span>
                <span>Proyekt: {task.project?.name}</span>
                <span>Yaranıb: {new Date(task.created_at).toLocaleDateString("az-AZ")}</span>
              </div>

              <Separator />

              {/* Comments */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare size={16} className="text-slate-500" />
                  <h3 className="text-sm font-semibold text-slate-900">Şərhlər ({comments?.length || 0})</h3>
                </div>

                {/* Comment Form */}
                <form onSubmit={handleComment} className="flex gap-2 mb-5">
                  <div className="w-8 h-8 rounded-full bg-brand-400 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {user?.name?.charAt(0)}
                  </div>
                  <div className="flex-1 flex gap-2">
                    <Input
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Şərh yazın..."
                      className="flex-1"
                    />
                    <Button type="submit" size="icon" disabled={!commentText.trim() || createComment.isPending}>
                      <Send size={14} />
                    </Button>
                  </div>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {commentsLoading ? (
                    <div className="flex justify-center py-4">
                      <div className="w-5 h-5 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : comments?.length > 0 ? (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3 group">
                        <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {comment.user?.name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">{comment.user?.name}</span>
                            <span className="text-xs text-slate-400">{new Date(comment.created_at).toLocaleString("az-AZ")}</span>
                            {comment.user_id === user?.id && (
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-slate-600 mt-1 leading-relaxed">{comment.body}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-400 text-center py-4">Hələ şərh yoxdur</p>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
