import Constants from 'expo-constants';
/**
 * RescuePlate runtime config. The Java backend serves POST /api/write
 * and POST /api/impact. On web the app calls the same-origin /api path;
 * on native, EXPO_PUBLIC_API_URL is the deployed origin. When no backend
 * answers, the app falls back to its on-device demo engine (lib/logic.ts)
 * and labels the result DEMO. No key ever lives in app code.
 */
export const API_BASE = (process.env.EXPO_PUBLIC_API_URL ?? '').trim().replace(/\/$/, '');
export const API_BASE_DEFAULT = 'http://localhost:3000';
export const backendUrl: string = API_BASE;
export const firebaseConfigured = false;
export const aiMode: 'live' | 'demo' = 'demo';
export const appName: string = Constants.expoConfig?.name ?? 'RescuePlate';
export const appVersion: string = Constants.expoConfig?.version ?? '1.0.0';
export const figmaUrl = 'https://www.figma.com/design/Au3z8C5gavp09Z8rIYHzt5';
