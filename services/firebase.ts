import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { FIREBASE_CONFIG, CRATE_FIRESTORE_PATH, USERS_COLLECTION } from '@/constants/api';
import type { CrateItem, User } from '@/types';

// ---- Initialize Firebase ----
const app = getApps().length === 0 ? initializeApp(FIREBASE_CONFIG) : getApps()[0];
export const auth = getAuth(app);
export const firestore = getFirestore(app);

// ---- Auth ----
export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const u = result.user;
  return {
    uid: u.uid,
    displayName: u.displayName ?? 'Music Fan',
    email: u.email ?? '',
    photoURL: u.photoURL,
  };
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export function onAuthChanged(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, (firebaseUser) => {
    if (firebaseUser) {
      callback({
        uid: firebaseUser.uid,
        displayName: firebaseUser.displayName ?? 'Music Fan',
        email: firebaseUser.email ?? '',
        photoURL: firebaseUser.photoURL,
      });
    } else {
      callback(null);
    }
  });
}

// ---- Crate Firestore helpers ----
export async function addToCrateFirestore(userId: string, item: CrateItem): Promise<void> {
  const ref = doc(firestore, USERS_COLLECTION, userId, CRATE_FIRESTORE_PATH, item.songId);
  await setDoc(ref, {
    ...item,
    addedAt: serverTimestamp(),
  });
}

export async function removeFromCrateFirestore(userId: string, songId: string): Promise<void> {
  const ref = doc(firestore, USERS_COLLECTION, userId, CRATE_FIRESTORE_PATH, songId);
  await deleteDoc(ref);
}

export function syncCrateFromFirestore(
  userId: string,
  onUpdate: (items: CrateItem[]) => void,
): () => void {
  const ref = collection(firestore, USERS_COLLECTION, userId, CRATE_FIRESTORE_PATH);
  return onSnapshot(ref, (snapshot) => {
    const items: CrateItem[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        ...data,
        addedAt: data.addedAt?.toDate?.() ?? new Date(),
      } as CrateItem;
    });
    onUpdate(items.sort((a, b) => b.addedAt.getTime() - a.addedAt.getTime()));
  });
}
