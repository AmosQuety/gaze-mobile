export type EnvironmentMode = 'development' | 'preview' | 'production';

export interface AppConfig {
  appName: string;
  environment: EnvironmentMode;
  apiBaseUrl: string;
  authHubUrl: string;
  authHubClientId: string;
  cloudinaryCloudName: string;
}

export interface UserProfileDraft {
  firstName: string;
  birthDate: string;
  gender: string;
  interestedIn: string;
  city: string;
  country: string;
  bio: string;
}

export interface MatchSummary {
  id: string;
  name: string;
  age: number;
  city: string;
  bio: string;
  imageUrl: string;
}

export interface SwipeEvent {
  targetUserId: string;
  swipeType: 'like' | 'pass' | 'super_like';
}
