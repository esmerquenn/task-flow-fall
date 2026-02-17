import { useQuery } from '@tanstack/react-query';
import api from '../axios';

export function useDashboard(workspaceId) {
  return useQuery({
    queryKey: ['dashboard', workspaceId],
    queryFn: async () => {
      const { data } = await api.get(`/workspaces/${workspaceId}/dashboard`);
      return data;
    },
    enabled: !!workspaceId,
    staleTime: 30 * 1000, // 30 saniyə cache
  });
}