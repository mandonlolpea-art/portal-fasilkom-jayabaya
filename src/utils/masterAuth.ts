// # Utilitas keamanan autentikasi Akun Master: hashing kata sandi (scrypt), token sesi, CAPTCHA bertanda tangan, honeypot, & pembatasan percobaan gagal
import crypto from 'node:crypto';
import { isValidEmailAddress } from './serverValidation.ts';

const SCRYPT_KEY_LENGTH = 64;
const TOKEN_PREFIX = 'mstr';
const CAPTCHA_PREFIX = 'cap';
const DEFAULT_TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // Sesi login berlaku 12 jam
const CAPTCHA_TTL_MS = 3 * 60 * 1000; // Kode CAPTCHA otomatis kedaluwarsa dalam 3 menit
const CAPTCHA_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// Gunakan kunci rahasia dari .env jika tersedia; jika belum, buat kunci acak sementara di memori server
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env['ADMIN_SESSION_SECRET']?.trim();
  return configured && configured.length >= 16 ? configured : EPHEMERAL_SESSION_SECRET;
}

export interface MasterSessionPayload {
  typ: 'master-admin';
  email: string;
  displayName: string;
  /** Sidik jari singkat hash kata sandi agar token lama otomatis tidak berlaku saat sandi diganti */
  pwdVer?: string;
  iat: number;
  exp: number;
}

/** Buat sidik jari singkat (16 hex) dari hash kata sandi untuk validasi versi sesi */
export function computePasswordVersion(passwordHash?: string | null): string {
  if (!passwordHash || typeof passwordHash !== 'string') return '';
  return crypto.createHash('sha256').update(passwordHash, 'utf8').digest('hex').slice(0, 16);
}

// Bandingkan dua teks dengan waktu proses konstan (anti timing-attack)
export function constantTimeStringMatch(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a, 'utf8').digest();
  const digestB = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

// Acak kata sandi menggunakan algoritma scrypt dengan salt unik sebelum disimpan ke database
export function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

// Cocokkan kata sandi masukan user dengan hash scrypt yang tersimpan
export function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex || !/^[0-9a-f]+$/i.test(expectedHex)) return false;

  try {
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

// Buat token sesi bertanda tangan digital (HMAC SHA-256) setelah login berhasil
export function signMasterSessionToken(params: {
  email: string;
  displayName: string;
  pwdVer?: string;
  ttlMs?: number;
}): { token: string; expiresAt: number } {
  const now = Date.now();
  const exp = now + (params.ttlMs ?? DEFAULT_TOKEN_TTL_MS);
  const payload: MasterSessionPayload = {
    typ: 'master-admin',
    email: params.email.trim().toLowerCase(),
    displayName: params.displayName.trim() || 'Master Administrator FIK',
    ...(params.pwdVer ? { pwdVer: params.pwdVer } : {}),
    iat: now,
    exp,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingInput = `${TOKEN_PREFIX}.${encodedPayload}`;
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');

  return {
    token: `${signingInput}.${signature}`,
    expiresAt: exp,
  };
}

// Periksa keaslian dan masa berlaku token sesi Master dari header Authorization
export function verifyMasterSessionToken(token: string): MasterSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== TOKEN_PREFIX) return null;

  const [, encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const signingInput = `${TOKEN_PREFIX}.${encodedPayload}`;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length) return null;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

  try {
    const raw = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as Partial<MasterSessionPayload>;
    if (
      raw.typ !== 'master-admin' ||
      typeof raw.email !== 'string' ||
      !isValidEmailAddress(raw.email) ||
      typeof raw.exp !== 'number' ||
      raw.exp <= Date.now()
    ) {
      return null;
    }
    return {
      typ: 'master-admin',
      email: raw.email.trim().toLowerCase(),
      displayName:
        typeof raw.displayName === 'string' && raw.displayName.trim()
          ? raw.displayName.trim()
          : 'Master Administrator FIK',
      ...(typeof raw.pwdVer === 'string' && raw.pwdVer.length > 0 && raw.pwdVer.length <= 32
        ? { pwdVer: raw.pwdVer }
        : {}),
      iat: typeof raw.iat === 'number' ? raw.iat : 0,
      exp: raw.exp,
    };
  } catch {
    return null;
  }
}

export function parseMasterCredentialInput(
  raw: unknown,
  options: { requireConfirm?: boolean } = {},
): { ok: true; data: { email: string; password: string } } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Payload kredensial Akun Master tidak valid.' };
  }
  const obj = raw as Record<string, unknown>;
  const email = typeof obj.email === 'string' ? obj.email.trim().toLowerCase() : '';
  const password = typeof obj.password === 'string' ? obj.password : '';
  const confirmPassword =
    typeof obj.confirmPassword === 'string' ? obj.confirmPassword : '';

  if (!email || !isValidEmailAddress(email) || email.length > 120) {
    return { ok: false, error: 'Masukkan alamat email Akun Master yang valid.' };
  }
  if (password.length < 8 || password.length > 128) {
    return {
      ok: false,
      error: 'Kata sandi Akun Master harus terdiri dari 8 hingga 128 karakter.',
    };
  }
  if (options.requireConfirm && password !== confirmPassword) {
    return { ok: false, error: 'Konfirmasi kata sandi tidak cocok.' };
  }
  return { ok: true, data: { email, password } };
}

export interface CaptchaChallengeResult {
  code: string;
  captchaToken: string;
  expiresAt: number;
  ttlSeconds: number;
}

interface CaptchaTokenPayload {
  typ: 'captcha';
  nonce: string;
  digest: string;
  exp: number;
}

// Buat kode acak 6 karakter yang dibungkus dalam token bertanda tangan (tidak menyita RAM di server saat dibuat)
export function createCaptchaChallenge(ttlMs: number = CAPTCHA_TTL_MS): CaptchaChallengeResult {
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += CAPTCHA_ALPHABET[crypto.randomInt(0, CAPTCHA_ALPHABET.length)];
  }
  // Kode asli tidak disimpan di memori; hanya hash SHA-256 yang dimasukkan ke dalam token
  const digest = crypto
    .createHash('sha256')
    .update(code.toLowerCase(), 'utf8')
    .digest('hex');
  const expiresAt = Date.now() + ttlMs;
  const payload: CaptchaTokenPayload = {
    typ: 'captcha',
    nonce: crypto.randomBytes(8).toString('hex'),
    digest,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signingInput = `${CAPTCHA_PREFIX}.${encoded}`;
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');

  return {
    code,
    captchaToken: `${signingInput}.${sig}`,
    expiresAt,
    ttlSeconds: Math.max(1, Math.round(ttlMs / 1000)),
  };
}

// Verifikasi token CAPTCHA beserta batas waktu kedaluwarsa dan kecocokan kode
export function verifyCaptchaChallenge(
  captchaToken: unknown,
  answer: unknown,
): { ok: true; nonce: string; exp: number } | { ok: false } {
  if (typeof captchaToken !== 'string' || typeof answer !== 'string') {
    return { ok: false };
  }
  const cleanAnswer = answer.replace(/\s+/g, '').trim().toLowerCase();
  if (cleanAnswer.length !== 6) {
    return { ok: false };
  }
  const parts = captchaToken.split('.');
  if (parts.length !== 3 || parts[0] !== CAPTCHA_PREFIX) {
    return { ok: false };
  }
  const [, encoded, providedSig] = parts;
  if (!encoded || !providedSig) return { ok: false };

  const signingInput = `${CAPTCHA_PREFIX}.${encoded}`;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(signingInput)
    .digest('base64url');

  const bufProvided = Buffer.from(providedSig, 'utf8');
  const bufExpected = Buffer.from(expectedSig, 'utf8');
  if (bufProvided.length !== bufExpected.length) return { ok: false };
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return { ok: false };

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8'),
    ) as Partial<CaptchaTokenPayload>;
    if (
      payload.typ !== 'captcha' ||
      typeof payload.nonce !== 'string' ||
      typeof payload.digest !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.exp <= Date.now()
    ) {
      return { ok: false };
    }
    const answerDigest = crypto
      .createHash('sha256')
      .update(cleanAnswer, 'utf8')
      .digest('hex');
    if (!constantTimeStringMatch(answerDigest, payload.digest)) {
      return { ok: false };
    }
    return { ok: true, nonce: payload.nonce, exp: payload.exp };
  } catch {
    return { ok: false };
  }
}

// Deteksi jebakan bot tersembunyi (honeypot): manusia tidak melihat kolom ini, bot otomatis sering mengisinya
export function isHoneypotTriggered(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  const obj = raw as Record<string, unknown>;
  const trap = obj['hpTrap'];
  return typeof trap === 'string' && trap.trim().length > 0;
}

export interface LoginThrottleOptions {
  windowMs?: number;
  maxFailures?: number;
  cooldownMs?: number;
  burstWindowMs?: number;
  maxBurstRequests?: number;
  maxTrackedKeys?: number;
}

export interface LoginThrottle {
  checkAllowed: (key: string, now?: number) => { allowed: true } | { allowed: false; retryAfterSeconds: number };
  recordFailure: (key: string, now?: number) => void;
  reset: (key: string) => void;
}

// Pembatas percobaan gagal (rate limiter) hemat RAM dengan pembersihan otomatis data kedaluwarsa
export function createLoginThrottle(options: LoginThrottleOptions = {}): LoginThrottle {
  const windowMs = options.windowMs ?? 10 * 60 * 1000;
  const maxFailures = options.maxFailures ?? 10;
  const cooldownMs = options.cooldownMs ?? 5 * 60 * 1000;
  const burstWindowMs = options.burstWindowMs ?? 5 * 60 * 1000;
  const maxBurstRequests = options.maxBurstRequests ?? 30;
  const maxTrackedKeys = options.maxTrackedKeys ?? 300;

  const failureMap = new Map<string, number[]>();
  const blockedUntilMap = new Map<string, number>();
  const burstMap = new Map<string, number[]>();

  const pruneMaps = (now: number) => {
    for (const [k, list] of failureMap.entries()) {
      if (list.every((ts) => now - ts >= windowMs)) failureMap.delete(k);
    }
    for (const [k, exp] of blockedUntilMap.entries()) {
      if (exp <= now) blockedUntilMap.delete(k);
    }
    for (const [k, list] of burstMap.entries()) {
      if (list.every((ts) => now - ts >= burstWindowMs)) burstMap.delete(k);
    }
    // Jaga agar jumlah catatan di RAM tidak pernah melewati batas aman
    while (failureMap.size > maxTrackedKeys) {
      const oldestKey = failureMap.keys().next().value;
      if (oldestKey === undefined) break;
      failureMap.delete(oldestKey);
    }
    while (burstMap.size > maxTrackedKeys) {
      const oldestKey = burstMap.keys().next().value;
      if (oldestKey === undefined) break;
      burstMap.delete(oldestKey);
    }
  };

  return {
    checkAllowed(key: string, now: number = Date.now()) {
      pruneMaps(now);
      const blockedUntil = blockedUntilMap.get(key);
      if (blockedUntil && blockedUntil > now) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((blockedUntil - now) / 1000)),
        };
      }
      if (blockedUntil && blockedUntil <= now) {
        blockedUntilMap.delete(key);
      }

      const prevBurst = burstMap.get(key) ?? [];
      const activeBurst = prevBurst.filter((ts) => now - ts < burstWindowMs);
      if (activeBurst.length >= maxBurstRequests) {
        burstMap.set(key, activeBurst);
        const oldest = activeBurst[0] ?? now;
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((oldest + burstWindowMs - now) / 1000)),
        };
      }
      activeBurst.push(now);
      burstMap.set(key, activeBurst);
      return { allowed: true };
    },

    recordFailure(key: string, now: number = Date.now()) {
      pruneMaps(now);
      const prev = failureMap.get(key) ?? [];
      const active = prev.filter((ts) => now - ts < windowMs);
      active.push(now);
      failureMap.set(key, active);
      if (active.length >= maxFailures) {
        blockedUntilMap.set(key, now + cooldownMs);
      }
    },

    reset(key: string) {
      failureMap.delete(key);
      blockedUntilMap.delete(key);
      burstMap.delete(key);
    },
  };
}
