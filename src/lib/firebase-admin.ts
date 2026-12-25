// # Konfigurasi Firebase Admin di sisi server (dimuat secara lazy saat login Google diverifikasi)
// Mencegah error inisialisasi di serverless (Vercel) pada route yang tidak memakai login Google.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Auth } from 'firebase-admin/auth';

let cachedProjectId: string | null = null;
let cachedAuth: Auth | null = null;

async function resolveFirebaseProjectId(): Promise<string> {
  const fromEnv = process.env['FIREBASE_PROJECT_ID']?.trim();
  if (fromEnv) return fromEnv;

  if (cachedProjectId) return cachedProjectId;

  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  const raw = await readFile(configPath, 'utf8');
  const parsed = JSON.parse(raw) as { projectId?: unknown };
  if (typeof parsed.projectId !== 'string' || !parsed.projectId.trim()) {
    throw new Error('projectId Firebase tidak ditemukan pada firebase-applet-config.json.');
  }
  cachedProjectId = parsed.projectId.trim();
  return cachedProjectId;
}

/** Muat instance Firebase Admin Auth hanya saat ada token login Google yang perlu diverifikasi */
export async function getAdminAuth(): Promise<Auth> {
  if (cachedAuth) return cachedAuth;

  const [{ getApp, getApps, initializeApp }, { getAuth }, projectId] = await Promise.all([
    import('firebase-admin/app'),
    import('firebase-admin/auth'),
    resolveFirebaseProjectId(),
  ]);

  const adminApp = getApps().length ? getApp() : initializeApp({ projectId });
  cachedAuth = getAuth(adminApp);
  return cachedAuth;
}
