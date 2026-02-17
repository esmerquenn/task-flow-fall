import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../axios";

export function useTeamMembers(workspaceId) {
  return useQuery({
    queryKey: ["team", workspaceId],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/members`);
      return data.members;
    },
    enabled: !!workspaceId,
  });
}

export function useInviteMember(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteData) => {
      const { data } = await api.post(`/workspaces/${workspaceId}/invite`, inviteData);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", workspaceId] });
    },
  });
}

export function useUpdateMemberRole(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }) => {
      const { data } = await api.put(`/workspaces/${workspaceId}/members/${userId}`, { role });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", workspaceId] });
    },
  });
}

export function useRemoveMember(workspaceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId) => {
      await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team", workspaceId] });
    },
  });
}
