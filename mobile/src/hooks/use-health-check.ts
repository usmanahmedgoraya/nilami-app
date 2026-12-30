import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api';

export interface HealthResponse {
  status: 'ok';
  environment: string;
  uptime: number;
  timestamp: string;
}

export function useHealthCheck() {
  return useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const { data } = await apiClient.get<HealthResponse>('/health');
      return data;
    },
  });
}
