import { getPublicPortalData } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import { handleNextApiError, jsonNoStore } from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const data = await getPublicPortalData();
    return jsonNoStore(data);
  } catch (error) {
    return handleNextApiError(error, 'Gagal memuat data portal publik.');
  }
}
