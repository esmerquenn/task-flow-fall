import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../axios";

// Fetch all spaces for a workspace
export function useSpaces(workspaceId) {
  return useQuery({
    queryKey: ["spaces", workspaceId],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/spaces`);
      return data.spaces;
    },
    enabled: !!workspaceId,
  });
}

// Create a new space
export function useCreateSpace(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (spaceData) => {
      const { data } = await api.post(`/workspaces/${workspaceId}/spaces`, spaceData);
      return data.space;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", workspaceId] });
    },
  });
}

// Update a space
export function useUpdateSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ spaceId, ...spaceData }) => {
      const { data } = await api.put(`/spaces/${spaceId}`, spaceData);
      return data.space;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });
}

// Delete a space
export function useDeleteSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (spaceId) => {
      await api.delete(`/spaces/${spaceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
    },
  });
}

// Reorder spaces
export function useReorderSpaces(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (spaces) => {
      await api.patch(`/workspaces/${workspaceId}/spaces/reorder`, { spaces });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces", workspaceId] });
    },
  });
}
