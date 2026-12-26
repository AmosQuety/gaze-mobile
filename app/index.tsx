import { Redirect } from 'expo-router';

import { useAuthStore } from '@/store/auth-store';

export default function IndexRoute() {
  const status = useAuthStore((state) => state.status);
  return <Redirect href={status === 'signedIn' ? '/(tabs)' : '/(auth)/login'} />;
}
