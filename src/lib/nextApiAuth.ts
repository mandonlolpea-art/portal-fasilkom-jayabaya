// # Utilitas server Next.js App Router: autentikasi Master/Sub-Admin & Google, throttling, CAPTCHA nonce, validasi body, dan penanganan error
import { NextResponse } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';
import {
  ensureMasterAdminUser,
  getAuthorizedUserWithPassword,
  getMasterCredentialState,
  syncVerifiedUser,
} from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import type { AdminUserRecord } from '@/types/faculty.ts';
import {
  computePasswordVersion,
  constantTimeStringMatch,
  createLoginThrottle,
  hashPasswordScrypt,
  verifyMasterSessionToken,
  type MasterSessionPayload,
} from '@/utils/masterAuth.ts';

export interface NextAuthContext {
  user?: DecodedIdToken;
  masterSession?: MasterSessionPayload;
  adminUser: AdminUserRecord;
}

const DEFAULT_JSON_LIMIT_BYTES = 256 * 1024;
const MAX_CAPTCHA_NONCES = 250;

const MAX_PUBLIC_RATE_LIMIT_KEYS = 500;

// Persist singleton throttle & nonce store across hot-reloads in dev
const globalSecurity = globalThis as unknown as {
  _fikLoginThrottle?: ReturnType<typeof createLoginThrottle>;
  _fikUsedCaptchaNonces?: Map<string, number>;
  _fikDummyScryptHash?: string;
  _fikPublicRateLimits?: Map<string, number[]>;
};

export const masterLoginThrottle =
  globalSecurity._fikLoginThrottle ??
  (globalSecurity._fikLoginThrottle = createLoginThrottle({
    windowMs: 10 * 60 * 1000,
    maxFailures: 10,
    cooldownMs: 5 * 60 * 1000,
    burstWindowMs: 5 * 60 * 1000,
    maxBurstRequests: 30,
  }));

/** Buat hash acak scrypt satu kali secara lazy untuk mitigasi timing attack */
export function getDummyScryptHash(): string {
  if (!globalSecurity._fikDummyScryptHash) {
    globalSecurity._fikDummyScryptHash = hashPasswordScrypt('timing-padding-reference-key');
  }
  return globalSecurity._fikDummyScryptHash;
}

const usedCaptchaNonces =
  globalSecurity._fikUsedCaptchaNonces ??
  (globalSecurity._fikUsedCaptchaNonces = new Map<string, number>());

function cleanupExpiredCaptchaNonces(now: number = Date.now()) {
  for (const [key, exp] of usedCaptchaNonces.entries()) {
    if (exp <= now) usedCaptchaNonces.delete(key);
  }
  while (usedCaptchaNonces.size > MAX_CAPTCHA_NONCES) {
    const oldest = usedCaptchaNonces.keys().next().value;
    if (oldest === undefined) break;
    usedCaptchaNonces.delete(oldest);
  }
}

export function consumeCaptchaNonce(nonce: string, expTimestamp: number): boolean {
  const now = Date.now();
  cleanupExpiredCaptchaNonces(now);
  const existingExp = usedCaptchaNonces.get(nonce);
  if (existingExp && existingExp > now) {
    return false;
  }
  usedCaptchaNonces.set(nonce, Math.min(expTimestamp, now + 5 * 60 * 1000));
  return true;
}

export function getClientIp(req: Request): string {
  if (process.env['TRUST_CLOUDFLARE_IP'] === 'true') {
    const cfIp = req.headers.get('cf-connecting-ip')?.trim();
    if (cfIp) return cfIp;
  }
  const vercelIp = req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim();
  if (vercelIp) return vercelIp;
  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const first = xff.split(',')[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;
  return 'unknown';
}

const publicRateLimits =
  globalSecurity._fikPublicRateLimits ??
  (globalSecurity._fikPublicRateLimits = new Map<string, number[]>());

export function checkPublicRateLimit(
  bucket: string,
  ip: string,
  maxRequests: number,
  windowMs: number,
): { allowed: true } | { allowed: false; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;
  const key = `${bucket}:${ip || 'unknown'}`;

  if (publicRateLimits.size >= MAX_PUBLIC_RATE_LIMIT_KEYS) {
    for (const [existingKey, timestamps] of publicRateLimits.entries()) {
      const latest = timestamps[timestamps.length - 1] ?? 0;
      if (latest <= cutoff) publicRateLimits.delete(existingKey);
    }
    while (publicRateLimits.size >= MAX_PUBLIC_RATE_LIMIT_KEYS) {
      const oldestKey = publicRateLimits.keys().next().value;
      if (oldestKey === undefined) break;
      publicRateLimits.delete(oldestKey);
    }
  }

  const existing = publicRateLimits.get(key) ?? [];
  const recent = existing.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    publicRateLimits.set(key, recent);
    const retryAfterSec = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  publicRateLimits.set(key, recent);
  return { allowed: true };
}

export function jsonNoStore(data: unknown, init?: ResponseInit): NextResponse {
  const headers = new Headers(init?.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  return NextResponse.json(data, { ...init, headers });
}

export function detectImageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

export async function readJsonBodyWithLimit(
  req: Request,
  maxBytes: number = DEFAULT_JSON_LIMIT_BYTES,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader) {
    const parsedLength = Number(contentLengthHeader);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        response: jsonNoStore(
          {
            error:
              maxBytes > DEFAULT_JSON_LIMIT_BYTES
                ? 'Ukuran gambar terlalu besar (maksimal 4 MB). Silakan pilih atau kompres gambar lebih kecil.'
                : 'Ukuran permintaan melebihi batas yang diizinkan.',
          },
          { status: 413 },
        ),
      };
    }
  }

  let raw = '';
  try {
    raw = await req.text();
  } catch {
    return {
      ok: false,
      response: jsonNoStore({ error: 'Gagal membaca isi permintaan.' }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
    return {
      ok: false,
      response: jsonNoStore(
        {
          error:
            maxBytes > DEFAULT_JSON_LIMIT_BYTES
              ? 'Ukuran gambar terlalu besar (maksimal 4 MB). Silakan pilih atau kompres gambar lebih kecil.'
              : 'Ukuran permintaan melebihi batas yang diizinkan.',
        },
        { status: 413 },
      ),
    };
  }

  if (!raw.trim()) {
    return { ok: true, data: {} };
  }

  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      response: jsonNoStore({ error: 'Format JSON permintaan tidak valid.' }, { status: 400 }),
    };
  }
}

export function handleNextApiError(error: unknown, fallbackMessage: string): NextResponse {
  if (error instanceof Error) {
    if (error.message === 'NOT_FOUND') {
      return jsonNoStore({ error: 'Data tidak ditemukan.' }, { status: 404 });
    }
    if (error.message === 'SELF_DEMOTE_FORBIDDEN') {
      return jsonNoStore(
        { error: 'Anda tidak dapat menurunkan peran admin akun Anda sendiri.' },
        { status: 400 },
      );
    }
    if (error.message === 'SELF_DELETE_FORBIDDEN') {
      return jsonNoStore(
        { error: 'Anda tidak dapat menghapus akun admin yang sedang digunakan.' },
        { status: 400 },
      );
    }
    if (error.message === 'LAST_ADMIN_FORBIDDEN') {
      return jsonNoStore(
        { error: 'Minimal harus terdapat satu admin aktif di sistem.' },
        { status: 400 },
      );
    }
    if (error.message === 'MASTER_DELETE_FORBIDDEN') {
      return jsonNoStore(
        { error: 'Akun Master utama tidak dapat dihapus dari daftar.' },
        { status: 400 },
      );
    }
    if (error.message === 'MASTER_PASSWORD_PANEL_REQUIRED') {
      return jsonNoStore(
        {
          error:
            'Kata sandi Akun Master utama hanya dapat diperbarui melalui panel Ubah Kredensial Master.',
        },
        { status: 400 },
      );
    }
    if (error.message === 'MASTER_ALREADY_CONFIGURED') {
      return jsonNoStore(
        {
          error:
            'Akun Master sudah diaktivasi sebelumnya. Silakan masuk menggunakan kata sandi Master Anda.',
        },
        { status: 409 },
      );
    }
    if (error.message === 'MASTER_MANAGED_BY_ENV') {
      return jsonNoStore(
        {
          error:
            'Kredensial Akun Master dikelola oleh variabel environment server (.env) dan tidak dapat diubah dari panel.',
        },
        { status: 400 },
      );
    }
  }
  console.error(fallbackMessage, error);
  return jsonNoStore({ error: fallbackMessage }, { status: 500 });
}

export async function isMasterCaller(ctx: NextAuthContext): Promise<boolean> {
  const email = ctx.adminUser.email.trim().toLowerCase();
  const masterState = await getMasterCredentialState();
  if (masterState.configured && constantTimeStringMatch(email, masterState.email)) {
    return true;
  }

  const bootstrapEmail = process.env['ADMIN_BOOTSTRAP_EMAIL']?.trim().toLowerCase();
  if (
    bootstrapEmail &&
    ctx.user &&
    ctx.user.email_verified === true &&
    constantTimeStringMatch(email, bootstrapEmail)
  ) {
    return true;
  }

  return false;
}

export type AuthGuardMode = 'dashboard' | 'admin' | 'master';

export async function authorizeRequest(
  req: Request,
  mode: AuthGuardMode,
): Promise<{ ok: true; ctx: NextAuthContext } | { ok: false; response: NextResponse }> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      response: jsonNoStore(
        { error: 'Autentikasi diperlukan. Silakan masuk melalui akun admin terlebih dahulu.' },
        { status: 401 },
      ),
    };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return {
      ok: false,
      response: jsonNoStore({ error: 'Token autentikasi kosong.' }, { status: 401 }),
    };
  }

  let masterSession: MasterSessionPayload | undefined;
  let firebaseUser: DecodedIdToken | undefined;

  if (token.startsWith('mstr.')) {
    const payload = verifyMasterSessionToken(token);
    if (!payload) {
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Sesi admin tidak valid atau telah kedaluwarsa. Silakan masuk ulang.' },
          { status: 401 },
        ),
      };
    }
    masterSession = payload;
  } else {
    try {
      const { getAdminAuth } = await import('@/lib/firebase-admin.ts');
      const adminAuth = await getAdminAuth();
      firebaseUser = await adminAuth.verifyIdToken(token);
    } catch (error) {
      console.error('Firebase ID token verification failed:', error);
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Sesi Google tidak valid atau telah kedaluwarsa. Silakan masuk ulang.' },
          { status: 401 },
        ),
      };
    }
  }

  let adminUser: AdminUserRecord | null = null;
  try {
    await ensureSeeded();

    if (masterSession) {
      const sessionEmail = masterSession.email.trim().toLowerCase();
      const masterState = await getMasterCredentialState();

      if (masterState.configured && constantTimeStringMatch(sessionEmail, masterState.email)) {
        if (masterState.source === 'db') {
          if (!masterState.passwordHash || !masterSession.pwdVer) {
            return {
              ok: false,
              response: jsonNoStore(
                { error: 'Sesi Akun Master tidak lagi valid. Silakan masuk ulang.' },
                { status: 401 },
              ),
            };
          }
          const currentVer = computePasswordVersion(masterState.passwordHash);
          if (!constantTimeStringMatch(masterSession.pwdVer, currentVer)) {
            return {
              ok: false,
              response: jsonNoStore(
                { error: 'Kata sandi Akun Master telah diperbarui. Silakan masuk ulang.' },
                { status: 401 },
              ),
            };
          }
        }
        adminUser = await ensureMasterAdminUser(sessionEmail);
      } else {
        const sub = await getAuthorizedUserWithPassword(sessionEmail);
        if (!sub || !sub.passwordHash) {
          return {
            ok: false,
            response: jsonNoStore(
              { error: 'Akun admin tidak ditemukan atau tidak memiliki akses kata sandi.' },
              { status: 403 },
            ),
          };
        }
        const currentVer = computePasswordVersion(sub.passwordHash);
        if (!masterSession.pwdVer || !constantTimeStringMatch(masterSession.pwdVer, currentVer)) {
          return {
            ok: false,
            response: jsonNoStore(
              { error: 'Kata sandi akun Anda telah diperbarui. Silakan masuk ulang.' },
              { status: 401 },
            ),
          };
        }
        adminUser = sub.record;
      }
    } else if (firebaseUser) {
      const email = firebaseUser.email?.trim().toLowerCase();
      if (!email || firebaseUser.email_verified !== true) {
        return {
          ok: false,
          response: jsonNoStore(
            { error: 'Akun Google harus memiliki alamat email yang telah terverifikasi.' },
            { status: 403 },
          ),
        };
      }
      adminUser = await syncVerifiedUser({
        uid: firebaseUser.uid,
        email,
        displayName: firebaseUser.name || email.split('@')[0],
        photoUrl: firebaseUser.picture || null,
      });
    }
  } catch (error) {
    console.error('Failed to authorize admin session:', error);
    return {
      ok: false,
      response: jsonNoStore(
        { error: 'Gagal memverifikasi sesi akun pada basis data.' },
        { status: 500 },
      ),
    };
  }

  if (!adminUser) {
    return {
      ok: false,
      response: jsonNoStore(
        { error: 'Akun Anda belum terdaftar atau tidak memiliki izin akses konsol admin.' },
        { status: 403 },
      ),
    };
  }

  const ctx: NextAuthContext = {
    user: firebaseUser,
    masterSession,
    adminUser,
  };

  if (mode === 'dashboard') {
    if (adminUser.role !== 'admin' && adminUser.role !== 'viewer') {
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Akses ditolak. Akun Anda tidak memiliki izin melihat konsol admin.' },
          { status: 403 },
        ),
      };
    }
  } else if (mode === 'admin') {
    if (adminUser.role !== 'admin') {
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Akses ditolak. Hanya Administrator yang dapat mengubah data.' },
          { status: 403 },
        ),
      };
    }
  } else if (mode === 'master') {
    if (adminUser.role !== 'admin') {
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Akses ditolak. Diperlukan hak akses Administrator.' },
          { status: 403 },
        ),
      };
    }
    const masterAllowed = await isMasterCaller(ctx);
    if (!masterAllowed) {
      return {
        ok: false,
        response: jsonNoStore(
          { error: 'Akses ditolak. Fitur ini hanya dapat diakses oleh Akun Master utama.' },
          { status: 403 },
        ),
      };
    }
  }

  return { ok: true, ctx };
}
