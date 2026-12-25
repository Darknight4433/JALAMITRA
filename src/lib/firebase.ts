import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getDatabase, type Database } from 'firebase/database';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyA4jYQuXV0qvwRKGwC6Em-oAJ7IEmaLX8k',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'adwaith-f2280.firebaseapp.com',
  databaseURL:
    import.meta.env.VITE_FIREBASE_DATABASE_URL ||
    'https://adwaith-f2280-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'adwaith-f2280',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'adwaith-f2280.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '572048806156',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:572048806156:web:40e1ba20b6036f773ff929',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-3DG8VS00BL',
};

export const app: FirebaseApp = initializeApp(firebaseConfig);
export const database: Database = getDatabase(app);

let analyticsInstance: Analytics | null = null;
void isSupported().then((supported) => {
  if (supported) {
    analyticsInstance = getAnalytics(app);
  }
});

export function getFirebaseAnalytics(): Analytics | null {
  return analyticsInstance;
}

export const firebaseProjectInfo = {
  projectId: firebaseConfig.projectId,
  databaseURL: firebaseConfig.databaseURL,
};
