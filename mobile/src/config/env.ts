import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveLocalhostForDevice(rawUrl: string): string {
  if (Platform.OS === 'web') {
    return rawUrl;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) {
    return rawUrl;
  }

  const lanHost = hostUri.split(':')[0];
  if (!lanHost) {
    return rawUrl;
  }

  return rawUrl.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/, `//${lanHost}`);
}

const rawApiUrl =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';
const rawSocketUrl =
  process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:3000';

export const ENV = {
  API_URL: resolveLocalhostForDevice(rawApiUrl),
  SOCKET_URL: resolveLocalhostForDevice(rawSocketUrl),
} as const;
