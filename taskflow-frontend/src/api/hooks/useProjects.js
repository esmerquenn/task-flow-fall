import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../axios";

export function useProjects(workspaceId) {
  return useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/projects`);
      return data.projects;
    },
    enabled: !!workspaceId,
  });
}

export function useProject(workspaceId, projectId) {
  return useQuery({
    queryKey: ["project", workspaceId, projectId],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/projects/${projectId}`);
      return data.project;
    },
    enabled: !!workspaceId && !!projectId,
  });
}

export function useCreateProject(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectData) => {
      const { data } = await api.post(`/workspaces/${workspaceId}/projects`, projectData);
      return data.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["spaces", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", workspaceId] });
    },
  });
}

export function useUpdateProject(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, ...projectData }) => {
      const { data } = await api.put(`/workspaces/${workspaceId}/projects/${projectId}`, projectData);
      return data.project;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
    },
  });
}

export function useDeleteProject(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId) => {
      await api.delete(`/workspaces/${workspaceId}/projects/${projectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["spaces", workspaceId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", workspaceId] });
    },
  });
}
