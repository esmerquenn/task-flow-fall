import { useQuery } from "@tanstack/react-query";
import api from "../axios";

export function useActivities(workspaceId, page = 1) {
  return useQuery({
    queryKey: ["activities", workspaceId, page],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/activities`, {
        params: { page, per_page: 20 },
      });
      return data;
    },
    enabled: !!workspaceId,
  });
}
