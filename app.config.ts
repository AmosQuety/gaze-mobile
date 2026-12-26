import 'dotenv/config';

export default ({ config }: { config: Record<string, unknown> }) => ({
  ...config,
  extra: {
    environment: process.env.EXPO_PUBLIC_ENVIRONMENT ?? 'development',
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8080',
    authHubUrl: process.env.EXPO_PUBLIC_AUTH_HUB_URL ?? 'https://authhub-npym.onrender.com/api/v1',
    authHubClientId: process.env.EXPO_PUBLIC_AUTH_HUB_CLIENT_ID ?? '',
    cloudinaryCloudName: process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME ?? 'gaze',
  },
});
