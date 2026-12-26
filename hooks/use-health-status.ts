import { useQuery } from '@tanstack/react-query';

import { appConfig } from '@/lib/env';

export interface HealthResponse {
  success: boolean;
  message: string;
  data: {
    status: string;
    service: string;
    environment: string;
  };
  timestamp: string;
}

async function fetchHealthStatus(): Promise<HealthResponse> {
  const response = await fetch(`${appConfig.apiBaseUrl}/api/v1/health`);

  if (!response.ok) {
    throw new Error('Unable to reach the Gaze API');
  }

  return (await response.json()) as HealthResponse;
}

export function useHealthStatus() {
  return useQuery({
    queryKey: ['health-status'],
    queryFn: fetchHealthStatus,
    refetchInterval: 30000,
  });
}
