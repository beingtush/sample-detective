export const SPOTIFY_BASE_URL = 'https://api.spotify.com/v1';
export const SPOTIFY_AUTH_URL = 'https://accounts.spotify.com/api/token';

export const SPOTIFY_CLIENT_ID = process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID ?? '';
// Client secret should NEVER be in client-side code. It's only used by proxy.js.
// Kept here only as fallback for local testing without proxy.
export const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET ?? '';

export const SAMPLE_API_BASE_URL = process.env.EXPO_PUBLIC_SAMPLE_API_BASE_URL ?? '';

export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export const SEARCH_DEBOUNCE_MS = 300;
export const AUDIO_PREVIEW_DURATION_MS = 30_000;
export const SEARCH_HISTORY_MAX = 10;
export const CRATE_FIRESTORE_PATH = 'crate';
export const USERS_COLLECTION = 'users';
export const SAMPLES_COLLECTION = 'samples';
export const CACHE_MAX_AGE_DAYS = 30;
