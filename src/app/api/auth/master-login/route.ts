import {
  ensureMasterAdminUser,
  getAuthorizedUserWithPassword,
  getMasterCredentialState,
  recordMasterLoginAudit,
} from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import {
  consumeCaptchaNonce,
  getClientIp,
  getDummyScryptHash,
  handleNextApiError,
  jsonNoStore,
  masterLoginThrottle,
  readJsonBodyWithLimit,
} from '@/lib/nextApiAuth.ts';
import {
  computePasswordVersion,
  constantTimeStringMatch,
  isHoneypotTriggered,
  parseMasterCredentialInput,
  signMasterSessionToken,
  verifyCaptchaChallenge,
  verifyPasswordScrypt,
} from '@/utils/masterAuth.ts';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const clientIp = getClientIp(req);
    const throttleCheck = masterLoginThrottle.checkAllowed(clientIp);
    if (!throttleCheck.allowed) {
      return jsonNoStore(
        {
          error: `Terlalu banyak percobaan login gagal. Demi keamanan, tunggu ${throttleCheck.retryAfterSeconds} detik sebelum mencoba lagi.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(throttleCheck.retryAfterSeconds) },
        },
      );
    }

    const bodyResult = await readJsonBodyWithLimit(req);
    if (!bodyResult.ok) return bodyResult.response;

    if (isHoneypotTriggered(bodyResult.data)) {
      masterLoginThrottle.recordFailure(clientIp);
      return jsonNoStore(
        { error: 'Permintaan login ditolak oleh sistem keamanan.' },
        { status: 400 },
      );
    }

    const bodyObj =
      bodyResult.data && typeof bodyResult.data === 'object'
        ? (bodyResult.data as Record<string, unknown>)
        : {};
    const captchaCheck = verifyCaptchaChallenge(
      bodyObj['captchaToken'],
      bodyObj['captchaAnswer'],
    );
    if (!captchaCheck.ok || !consumeCaptchaNonce(captchaCheck.nonce, captchaCheck.exp)) {
      return jsonNoStore(
        {
          error:
            'Kode verifikasi tidak sesuai atau sudah kedaluwarsa. Silakan ketik ulang kode baru.',
        },
        { status: 400 },
      );
    }

    const parsed = parseMasterCredentialInput(bodyResult.data, { requireConfirm: false });
    if (!parsed.ok) {
      return jsonNoStore({ error: parsed.error }, { status: 400 });
    }

    const state = await getMasterCredentialState();
    if (!state.configured) {
      return jsonNoStore(
        {
          error:
            'Akun Master belum diaktivasi. Silakan buat kata sandi Master terlebih dahulu.',
        },
        { status: 400 },
      );
    }

    const emailMatchesMaster = constantTimeStringMatch(parsed.data.email, state.email);
    let userRecord: Awaited<ReturnType<typeof ensureMasterAdminUser>> | null = null;
    let sessionPwdVer: string | undefined;

    if (emailMatchesMaster) {
      let masterPasswordOk = false;
      if (state.source === 'env') {
        const envPassword = process.env['ADMIN_MASTER_PASSWORD']?.trim() || '';
        masterPasswordOk =
          envPassword.length > 0 && constantTimeStringMatch(parsed.data.password, envPassword);
      } else if (state.source === 'db' && state.passwordHash) {
        masterPasswordOk = verifyPasswordScrypt(parsed.data.password, state.passwordHash);
        sessionPwdVer = computePasswordVersion(state.passwordHash);
      } else {
        verifyPasswordScrypt(parsed.data.password, getDummyScryptHash());
      }

      if (!masterPasswordOk) {
        masterLoginThrottle.recordFailure(clientIp);
        return jsonNoStore({ error: 'Email atau kata sandi tidak sesuai.' }, { status: 401 });
      }
      userRecord = await ensureMasterAdminUser(state.email);
    } else {
      const subAdmin = await getAuthorizedUserWithPassword(parsed.data.email);
      const subPasswordOk =
        subAdmin && subAdmin.passwordHash
          ? verifyPasswordScrypt(parsed.data.password, subAdmin.passwordHash)
          : (verifyPasswordScrypt(parsed.data.password, getDummyScryptHash()), false);

      if (!subAdmin || !subPasswordOk) {
        masterLoginThrottle.recordFailure(clientIp);
        return jsonNoStore({ error: 'Email atau kata sandi tidak sesuai.' }, { status: 401 });
      }
      userRecord = subAdmin.record;
      sessionPwdVer = computePasswordVersion(subAdmin.passwordHash);
    }

    if (!userRecord || (userRecord.role !== 'admin' && userRecord.role !== 'viewer')) {
      masterLoginThrottle.recordFailure(clientIp);
      return jsonNoStore(
        { error: 'Akun saat ini tidak memiliki izin masuk ke konsol admin.' },
        { status: 403 },
      );
    }

    masterLoginThrottle.reset(clientIp);
    await recordMasterLoginAudit(userRecord);
    const signed = signMasterSessionToken({
      email: userRecord.email,
      displayName: userRecord.displayName,
      pwdVer: sessionPwdVer,
    });
    return jsonNoStore({
      token: signed.token,
      expiresAt: signed.expiresAt,
      user: {
        email: userRecord.email,
        displayName: userRecord.displayName,
      },
    });
  } catch (error) {
    return handleNextApiError(error, 'Gagal memverifikasi login administrator.');
  }
}
