import { useQuery } from '@tanstack/react-query';

import { callApi } from '@/lib/api';

export interface MyProfile {
  profileComplete: boolean;
  missingFields: string[];
  firstName: string | null;
}

export function useMyProfile() {
  return useQuery({
    queryKey: ['my-profile'],
    queryFn: () => callApi<MyProfile>('/api/v1/profiles/me'),
  });
}
