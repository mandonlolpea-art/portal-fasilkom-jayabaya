// # Konfigurasi autentikasi Google (Firebase Auth) di sisi browser (frontend)
// Token sesi Akun Master disimpan khusus di memori JS (tidak di localStorage/sessionStorage).
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({
  prompt: 'select_account',
});

// Simpan token Bearer Akun Master hanya di memori JS agar tidak mudah dicuri skrip pihak ketiga
let masterBearerToken: string | null = null;

export function setMasterSessionToken(token: string | null): void {
  masterBearerToken = token ? token.trim() : null;
}

export function getMasterSessionToken(): string | null {
  return masterBearerToken;
}

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);

export const logOut = async () => {
  masterBearerToken = null;
  if (auth.currentUser) {
    await signOut(auth);
  }
};

export { onAuthStateChanged, type User };

export async function authFetch(
  input: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);

  if (masterBearerToken) {
    headers.set('Authorization', `Bearer ${masterBearerToken}`);
  } else {
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) {
      throw new Error('Silakan masuk dengan akun Google atau Akun Master terlebih dahulu.');
    }
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  return fetch(input, { ...init, headers });
}
