import { useEffect, useState } from 'react';
import { onValue, ref } from 'firebase/database';
import { database } from '@/lib/firebase';
import { FIREBASE_PATHS, type FirebaseConnectionState } from '@/types/firebase.types';

export function useFirebase(): FirebaseConnectionState {
  const [state, setState] = useState<FirebaseConnectionState>({
    connected: false,
    initializing: true,
    error: null,
    lastConnectedAt: null,
  });

  useEffect(() => {
    const connectedRef = ref(database, FIREBASE_PATHS.connected);
    const unsubscribe = onValue(
      connectedRef,
      (snapshot) => {
        const isConnected = snapshot.val() === true;
        setState((prev) => ({
          connected: isConnected,
          initializing: false,
          error: null,
          lastConnectedAt: isConnected ? Date.now() : prev.lastConnectedAt,
        }));
      },
      (error) => {
        setState((prev) => ({
          ...prev,
          connected: false,
          initializing: false,
          error: error.message || 'Unable to connect to Firebase Realtime Database',
        }));
      },
    );

    return () => unsubscribe();
  }, []);

  return state;
}
