import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SAFE_FILENAME_RE = /^media-\d+-[a-f0-9]+\.(jpg|png|webp)$/;

const MIME_BY_EXT: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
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
        'Content-Type': MIME_BY_EXT[match[1]] ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=604800, immutable',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  } catch {
    return NextResponse.json({ error: 'Berkas tidak ditemukan.' }, { status: 404 });
  }
}
