import { NextResponse } from 'next/server';
import { createCaptchaChallenge } from '@/utils/masterAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  const challenge = createCaptchaChallenge();
  return NextResponse.json(
    {
      captchaToken: challenge.captchaToken,
      code: challenge.code,
      expiresAt: challenge.expiresAt,
      ttlSeconds: challenge.ttlSeconds,
    },
    {
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}
