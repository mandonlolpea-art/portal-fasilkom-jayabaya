import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { findUploadedMedia } from '@/db/uploadedMediaRepo.ts';

export const dynamic = 'force-dynamic';

const SAFE_FILENAME_RE = /^media-\d+-[a-f0-9]+\.(jpg|png|webp)$/;

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const SECURITY_HEADERS = {
  'Cache-Control': 'public, max-age=604800, immutable',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy':
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; sandbox",
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  const cleanName = path.basename(filename);
  const match = SAFE_FILENAME_RE.exec(cleanName);
  if (!match || cleanName !== filename) {
    return NextResponse.json({ error: 'Berkas tidak ditemukan.' }, { status: 404 });
  }

  // Utama: baca dari PostgreSQL (permanen di Vercel + Neon maupun server kampus)
  try {
    const stored = await findUploadedMedia(cleanName);
    if (stored) {
      const buffer = Buffer.from(stored.dataBase64, 'base64');
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          ...SECURITY_HEADERS,
          'Content-Type': stored.mimeType || MIME_BY_EXT[match[1]] || 'application/octet-stream',
        },
      });
    }
  } catch {
    // Lanjut cek disk lokal bila tabel belum tersedia
  }

  // Cadangan: baca dari disk lokal public/uploads/
  const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
  const filePath = path.resolve(uploadsDir, cleanName);
  if (!filePath.startsWith(uploadsDir + path.sep)) {
    return NextResponse.json({ error: 'Akses berkas ditolak.' }, { status: 403 });
  }

  try {
    const data = await readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        ...SECURITY_HEADERS,
        'Content-Type': MIME_BY_EXT[match[1]] ?? 'application/octet-stream',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Berkas tidak ditemukan.' }, { status: 404 });
  }
}
