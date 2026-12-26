import { Redirect } from 'expo-router';

/**
 * Android also opens this route when AuthHub returns to the app. The sign-in is already being completed by then, so this
 * only moves on. The web version, in callback.web.tsx, does the completing.
 */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
