import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let app;
let auth;
let googleProvider;

// Check if variables are available before initializing
const hasConfig = 
  import.meta.env.VITE_FIREBASE_API_KEY && 
  import.meta.env.VITE_FIREBASE_PROJECT_ID;

if (hasConfig) {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export const signInWithGoogle = async () => {
  if (!hasConfig) {
    return {
      user: {
        uid: "mock-uid-developer",
        email: "developer@frontendforge.local",
        displayName: "Developer",
        photoURL: ""
      },
      idToken: "mock-token-developer@frontendforge.local"
    };
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    // Retrieve Firebase ID token for our backend verification
    const idToken = await result.user.getIdToken();
    return {
      user: result.user,
      idToken,
    };
  } catch (error) {
    console.error("Firebase Sign-In Error:", error);
    throw error;
  }
};

export { auth };
