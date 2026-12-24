import { jsonNoStore } from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

export async function GET() {
  return jsonNoStore({ status: 'ok', service: 'fasilkom-unjaya-portal', framework: 'nextjs' });
}
