import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../axios";

export function useComments(taskId) {
  return useQuery({
    queryKey: ["comments", taskId],
    queryFn: async () => {
      const { data } = await api.get(`/tasks/${taskId}/comments`);
      return data.comments;
    },
    enabled: !!taskId,
  });
}

export function useCreateComment(taskId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body) => {
      const { data } = await api.post(`/tasks/${taskId}/comments`, { body });
      return data.comment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", taskId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (commentId) => {
      await api.delete(`/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments"] });
    },
  });
}
