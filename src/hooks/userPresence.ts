// src/hooks/usePresence.ts
import { useEffect } from 'react';
import { ref, onValue, set, onDisconnect } from 'firebase/database';
import { auth, rtdb } from '../firebase';

export const usePresence = () => {
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const uid = user.uid;
    const userStatusDatabaseRef = ref(rtdb, '/status/' + uid);

    const isOfflineForDatabase = {
      state: 'offline',
      last_changed: Date.now(),
    };

    const isOnlineForDatabase = {
      state: 'online',
      last_changed: Date.now(),
    };

    const unsubscribe = onValue(ref(rtdb, '.info/connected'), (snapshot) => {
      if (snapshot.val() === false) {
        return;
      }

      onDisconnect(userStatusDatabaseRef).set(isOfflineForDatabase).then(() => {
        set(userStatusDatabaseRef, isOnlineForDatabase);
      });
    });
    
    return () => unsubscribe();

  }, []);
};