import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { callApi } from '@/lib/api';
import type { MyProfile, ProfileUpdate } from '@/lib/profile';

const MY_PROFILE_KEY = ['my-profile'];
const MY_PROFILE_PATH = '/api/v1/profiles/me';

export function useMyProfile() {
  return useQuery({ queryKey: MY_PROFILE_KEY, queryFn: () => callApi<MyProfile>(MY_PROFILE_PATH) });
}

export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (update: ProfileUpdate) => callApi<MyProfile>(MY_PROFILE_PATH, { method: 'PATCH', body: update }),
    onSuccess: async (profile) => {
      // A read that is still running may bring back the values from before the save
      await queryClient.cancelQueries({ queryKey: MY_PROFILE_KEY });
      queryClient.setQueryData(MY_PROFILE_KEY, profile);
    },
  });
}
