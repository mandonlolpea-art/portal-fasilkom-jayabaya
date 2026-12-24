import { jsonNoStore } from '@/lib/nextApiAuth.ts';
import { createCaptchaChallenge } from '@/utils/masterAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  const challenge = createCaptchaChallenge();
  return jsonNoStore({
    captchaToken: challenge.captchaToken,
    code: challenge.code,
    expiresAt: challenge.expiresAt,
    ttlSeconds: challenge.ttlSeconds,
  });
}
