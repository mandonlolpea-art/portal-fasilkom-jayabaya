import { incrementCalendarDownloadCount } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import { handleNextApiError, jsonNoStore } from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    await ensureSeeded();
    const count = await incrementCalendarDownloadCount();
    return jsonNoStore({ count });
  } catch (error) {
    return handleNextApiError(error, 'Gagal mencatat jumlah unduhan kalender.');
  }
}
