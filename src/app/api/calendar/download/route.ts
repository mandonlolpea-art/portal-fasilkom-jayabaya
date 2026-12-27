import { incrementCalendarDownloadCount } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import {
  checkPublicRateLimit,
  getClientIp,
  handleNextApiError,
  jsonNoStore,
} from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const rate = checkPublicRateLimit('calendar-download', getClientIp(req), 20, 60_000);
  if (!rate.allowed) {
    return jsonNoStore(
      { error: 'Terlalu banyak permintaan unduhan. Silakan tunggu beberapa saat.' },
      { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec) } },
    );
  }

  try {
    await ensureSeeded();
    const count = await incrementCalendarDownloadCount();
    return jsonNoStore({ count });
  } catch (error) {
    return handleNextApiError(error, 'Gagal mencatat jumlah unduhan kalender.');
  }
}
