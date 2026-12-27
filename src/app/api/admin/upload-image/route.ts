import crypto from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { saveUploadedMedia } from '@/db/uploadedMediaRepo.ts';
import {
  authorizeRequest,
  detectImageExtension,
  handleNextApiError,
  jsonNoStore,
  readJsonBodyWithLimit,
} from '@/lib/nextApiAuth.ts';

export const dynamic = 'force-dynamic';

// Batasi sedikit di bawah limit body serverless (4.5 MB di Vercel) agar error rapi dan mudah dipahami
const MAX_UPLOAD_JSON_BYTES = 4_200_000;
const MAX_DECODED_IMAGE_BYTES = 3_000_000;

const MIME_BY_EXT: Record<'jpg' | 'png' | 'webp', string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export async function POST(req: Request) {
  const auth = await authorizeRequest(req, 'admin');
  if (!auth.ok) return auth.response;

  try {
    const bodyResult = await readJsonBodyWithLimit(req, MAX_UPLOAD_JSON_BYTES);
    if (!bodyResult.ok) return bodyResult.response;

    const body = bodyResult.data as { dataUrl?: unknown };
    if (!body || typeof body.dataUrl !== 'string') {
      return jsonNoStore({ error: 'Payload gambar tidak valid.' }, { status: 400 });
    }
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
      body.dataUrl.trim(),
    );
    if (!match) {
      return jsonNoStore(
        { error: 'Hanya gambar PNG, JPG, atau WebP yang diizinkan.' },
        { status: 400 },
      );
    }
    const declaredMime = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length === 0 || buffer.length > MAX_DECODED_IMAGE_BYTES) {
      return jsonNoStore(
        { error: 'Ukuran gambar setelah kompresi maksimal 3 MB.' },
        { status: 400 },
      );
    }
    const ext = detectImageExtension(buffer);
    if (!ext || ext !== declaredMime) {
      return jsonNoStore(
        { error: 'Format atau isi berkas gambar tidak cocok atau korup.' },
        { status: 400 },
      );
    }

    const filename = `media-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;

    // Utama: simpan di PostgreSQL (permanen di Vercel + Neon, Railway, Render, dan server kampus)
    try {
      await saveUploadedMedia({
        filename,
        mimeType: MIME_BY_EXT[ext],
        sizeBytes: buffer.length,
        dataBase64: match[2],
      });
      return jsonNoStore({ url: `/uploads/${filename}` }, { status: 201 });
    } catch (dbError) {
      console.warn('Penyimpanan gambar ke PostgreSQL gagal, mencoba folder lokal:', dbError);
    }

    // Cadangan: simpan ke disk lokal (untuk pengembangan lokal / server kampus bila user DB tanpa izin CREATE)
    const uploadsDir = path.resolve(process.cwd(), 'public', 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    const targetPath = path.resolve(uploadsDir, filename);
    if (!targetPath.startsWith(uploadsDir + path.sep)) {
      return jsonNoStore({ error: 'Nama file unggahan tidak valid.' }, { status: 400 });
    }
    await writeFile(targetPath, buffer);
    return jsonNoStore({ url: `/uploads/${filename}` }, { status: 201 });
  } catch (error) {
    return handleNextApiError(error, 'Gagal mengunggah gambar media.');
  }
}
