import { NextResponse } from 'next/server';
import { getPublicPortalData } from '@/db/portalRepo.ts';
import { ensureSeeded } from '@/db/seed.ts';
import { handleNextApiError } from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await ensureSeeded();
    const data = await getPublicPortalData();
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    return handleNextApiError(error, 'Gagal memuat data portal publik.');
  }
}
