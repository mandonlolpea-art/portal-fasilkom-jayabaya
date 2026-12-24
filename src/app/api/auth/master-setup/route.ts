import { claimMasterCredentialInitial, getMasterCredentialState } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import {
  getClientIp,
  handleNextApiError,
  jsonNoStore,
  masterLoginThrottle,
  readJsonBodyWithLimit,
} from '@/lib/nextApiAuth.ts';
import {
  computePasswordVersion,
  hashPasswordScrypt,
  isHoneypotTriggered,
  parseMasterCredentialInput,
  signMasterSessionToken,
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
          error: `Terlalu banyak percobaan dalam waktu singkat. Coba lagi dalam ${throttleCheck.retryAfterSeconds} detik.`,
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
      return jsonNoStore({ error: 'Permintaan aktivasi tidak dapat diproses.' }, { status: 400 });
    }

    const state = await getMasterCredentialState();
    if (state.configured) {
      return jsonNoStore(
        { error: 'Akun Master sudah diaktivasi. Silakan masuk menggunakan kata sandi Master.' },
        { status: 409 },
      );
    }

    const parsed = parseMasterCredentialInput(bodyResult.data, { requireConfirm: true });
    if (!parsed.ok) {
      masterLoginThrottle.recordFailure(clientIp);
      return jsonNoStore({ error: parsed.error }, { status: 400 });
    }

    const passwordHash = hashPasswordScrypt(parsed.data.password);
    const userRecord = await claimMasterCredentialInitial({
      email: parsed.data.email,
      passwordHash,
    });
    masterLoginThrottle.reset(clientIp);
    const signed = signMasterSessionToken({
      email: userRecord.email,
      displayName: userRecord.displayName,
      pwdVer: computePasswordVersion(passwordHash),
    });
    return jsonNoStore(
      {
        token: signed.token,
        expiresAt: signed.expiresAt,
        user: {
          email: userRecord.email,
          displayName: userRecord.displayName,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return handleNextApiError(error, 'Gagal mengaktivasi Akun Master.');
  }
}
