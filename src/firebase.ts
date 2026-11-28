import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const CREATOR_ADMIN_EMAIL = 'tarotistasonline@gmail.com';
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function isVerifiedCreatorUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.emailVerified === true &&
      user.email?.toLowerCase() === CREATOR_ADMIN_EMAIL.toLowerCase()
  );
}

export function subscribeToCreatorAuth(onChange: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, (user) => {
    onChange(user);
  });
}

export async function signInAsCreator(): Promise<{ ok: boolean; error?: string; user?: User }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    if (!isVerifiedCreatorUser(result.user)) {
      await signOut(auth);
      return {
        ok: false,
        error: `Solo la cuenta autorizada (${CREATOR_ADMIN_EMAIL}) puede activar los permisos de creador.`,
      };
    }
    return { ok: true, user: result.user };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('popup-closed-by-user')) {
      return { ok: false };
    }
    return { ok: false, error: message };
  }
}

export async function signOutCreator(): Promise<void> {
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
