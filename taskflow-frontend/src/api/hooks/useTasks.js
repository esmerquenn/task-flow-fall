import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../axios";

// Fetch columns with their tasks for Kanban board
export function useColumns(projectId) {
  return useQuery({
    queryKey: ["columns", projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/tasks`);
      return data.columns;
    },
    enabled: !!projectId,
  });
}

// Legacy hook - now returns columns structure
export function useTasks(projectId) {
  return useQuery({
    queryKey: ["columns", projectId],
    queryFn: async () => {
      const { data } = await api.get(`/projects/${projectId}/tasks`);
      return data.columns;
    },
    enabled: !!projectId,
  });
}

export function useTask(taskId) {
  return useQuery({
    queryKey: ["task", taskId],
    queryFn: async () => {
      const { data } = await api.get(`/tasks/${taskId}`);
      return data.task;
    },
    enabled: !!taskId,
  });
}

export function useCreateTask(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskData) => {
      const { data } = await api.post(`/projects/${projectId}/tasks`, taskData);
      return data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns", projectId] });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, ...taskData }) => {
      const { data } = await api.put(`/tasks/${taskId}`, taskData);
      return data.task;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
      queryClient.invalidateQueries({ queryKey: ["task", data.id] });
    },
  });
}

// Move task to another column (drag & drop)
export function useMoveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, columnId, position }) => {
      const { data } = await api.patch(`/tasks/${taskId}/move`, { column_id: columnId, position });
      return data.task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
  });
}

// Legacy hook name for compatibility
export function useUpdateTaskStatus() {
  return useMoveTask();
}

export function useReorderTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tasks) => {
      await api.patch("/tasks/reorder", { tasks });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (taskId) => {
      await api.delete(`/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
  });
}

// Column management hooks
export function useCreateColumn(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (columnData) => {
      const { data } = await api.post(`/projects/${projectId}/columns`, columnData);
      return data.column;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns", projectId] });
    },
  });
}

export function useUpdateColumn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ columnId, ...columnData }) => {
      const { data } = await api.put(`/columns/${columnId}`, columnData);
      return data.column;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
  });
}

export function useDeleteColumn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (columnId) => {
      await api.delete(`/columns/${columnId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns"] });
    },
  });
}

export function useReorderColumns(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (columns) => {
      await api.patch(`/projects/${projectId}/columns/reorder`, { columns });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["columns", projectId] });
    },
  });
}
