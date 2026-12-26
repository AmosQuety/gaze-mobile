import Constants from 'expo-constants';

import type { AppConfig, EnvironmentMode } from '@/types';

const extra = Constants.expoConfig?.extra ?? {};

const environment = (extra.environment as EnvironmentMode | undefined) ?? 'development';

export const appConfig: AppConfig = {
  appName: 'Gaze',
  environment,
  apiBaseUrl: (extra.apiBaseUrl as string | undefined) ?? 'http://localhost:8080',
  authHubUrl: (extra.authHubUrl as string | undefined) ?? 'https://authhub-npym.onrender.com/api/v1',
  authHubClientId: (extra.authHubClientId as string | undefined) ?? '',
  cloudinaryCloudName: (extra.cloudinaryCloudName as string | undefined) ?? 'gaze',
};

export const isDevelopment = environment === 'development';
