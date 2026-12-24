import { getMasterCredentialState } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import { handleNextApiError, jsonNoStore } from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const state = await getMasterCredentialState();
    if (!state.configured) {
      return jsonNoStore({
        configured: false,
        mode: 'needs-setup',
        defaultEmail: state.email,
      });
    }
    return jsonNoStore({
      configured: true,
      mode: state.source,
    });
  } catch (error) {
    return handleNextApiError(error, 'Gagal memeriksa status Akun Master.');
  }
}
