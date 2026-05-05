import type { Profile, ScheduleDay, RunLog, CustomActivity } from '@couch-to-mcg/core';
import type { StorageAdapter } from '@couch-to-mcg/core';

/**
 * Firebase sync service — optional cloud sync layer.
 * Call init() with Firebase config to enable. All methods are no-ops until initialized.
 */
class FirebaseSyncService {
  private enabled = false;
  private db: any = null;
  private auth: any = null;
  private uid: string | null = null;

  async init(firebaseConfig: Record<string, string>): Promise<void> {
    try {
      const { initializeApp } = await import('firebase/app');
      const { getFirestore } = await import('firebase/firestore');
      const { getAuth, signInAnonymously } = await import('firebase/auth');

      const app = initializeApp(firebaseConfig);
      this.db = getFirestore(app);
      this.auth = getAuth(app);

      const cred = await signInAnonymously(this.auth);
      this.uid = cred.user.uid;
      this.enabled = true;
    } catch {
      console.warn('Firebase init failed — sync disabled');
      this.enabled = false;
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  async syncProfile(profile: Profile): Promise<void> {
    if (!this.enabled || !this.uid) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(this.db, `users/${this.uid}/profile`, 'main'), profile);
  }

  async syncScheduleDay(day: ScheduleDay): Promise<void> {
    if (!this.enabled || !this.uid) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(this.db, `users/${this.uid}/schedule`, day.date), day);
  }

  async syncRunLog(log: RunLog): Promise<void> {
    if (!this.enabled || !this.uid) return;
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(this.db, `users/${this.uid}/logs`, log.date), log);
  }

  async pullProfile(): Promise<Profile | null> {
    if (!this.enabled || !this.uid) return null;
    const { doc, getDoc } = await import('firebase/firestore');
    const snap = await getDoc(doc(this.db, `users/${this.uid}/profile`, 'main'));
    return snap.exists() ? (snap.data() as Profile) : null;
  }
}

export const firebaseSync = new FirebaseSyncService();
