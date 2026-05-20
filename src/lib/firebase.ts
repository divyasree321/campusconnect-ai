import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, browserLocalPersistence, setPersistence } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer } from 'firebase/firestore';
import fileConfig from '../../firebase-applet-config.json';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const metaEnv = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || fileConfig.apiKey || '',
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || fileConfig.authDomain || '',
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || fileConfig.projectId || '',
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || fileConfig.storageBucket || '',
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || fileConfig.messagingSenderId || '',
  appId: metaEnv.VITE_FIREBASE_APP_ID || fileConfig.appId || '',
  firestoreDatabaseId: metaEnv.VITE_FIREBASE_FIRESTORE_DATABASE_ID || fileConfig.firestoreDatabaseId || '(default)'
};

console.log('Configuring Firebase with Project ID:', firebaseConfig.projectId);

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use initializeFirestore for more control, especially with named databases
export const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId || '(default)');
export const auth = getAuth(app);

// Explicitly ensure session persistence is set to browser local persistence so it survives tab closes and page refreshes
setPersistence(auth, browserLocalPersistence)
  .then(() => {
    console.log('Firebase auth session persistence successfully established.');
  })
  .catch((err) => {
    console.error('Failed to set Firebase auth persistence:', err);
  });

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    console.log('Firebase Google auth successful for user:', result.user.email);
    return result.user;
  } catch (err: unknown) {
    const error = err as { code?: string; message?: string };
    console.error('Firebase Auth Error - code:', error?.code, 'message:', error?.message);
    
    // Explicit debug notes to help developers and users resolve deployment and configuration issues:
    if (error?.code === 'auth/unauthorized-domain') {
      console.error(
        'CRITICAL AUTH CONFIGURATION ERROR: The current domain is not authorized in the Firebase Console.\n' +
        'Please complete the following setup to authorize your domain:\n' +
        '1. Go to the Firebase Console: https://console.firebase.google.com/project/' + (firebaseConfig.projectId || '_') + '/authentication/providers\n' +
        '2. In the "Authorized domains" list, click "Add domain"\n' +
        '3. Add "localhost", "*.vercel.app", and your specifically deployed production domain.'
      );
    } else if (error?.code === 'auth/popup-blocked') {
      console.error('CRITICAL AUTH CONFIGURATION ERROR: Google sign-in popup was blocked by the browser. Please allow popups for this site.');
    } else if (error?.code === 'auth/configuration-not-found') {
      console.error('CRITICAL AUTH CONFIGURATION ERROR: Firebase Auth configuration not found. Check if Google sign-in is disabled in your Firebase console.');
    }
    
    throw error;
  }
};

// Connection test - downgraded to a function you can call if needed
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firebase connection successful');
  } catch (error) {
    console.error("Firebase connection failed:", error);
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
