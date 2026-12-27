// # Penyimpanan gambar unggahan CMS di PostgreSQL (permanen di Vercel + Neon maupun server kampus)
import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
import { uploadedMedia } from './schema.ts';

let ensureTablePromise: Promise<void> | null = null;

/** Buat tabel uploaded_media otomatis bila belum ada (aman dipanggil berulang kali) */
export async function ensureUploadedMediaTable(): Promise<void> {
  if (!ensureTablePromise) {
    ensureTablePromise = db
      .execute(sql`
        CREATE TABLE IF NOT EXISTS uploaded_media (
          filename TEXT PRIMARY KEY,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          data_base64 TEXT NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `)
      .then(() => undefined)
      .catch((error) => {
        ensureTablePromise = null;
        throw error;
      });
  }
  return ensureTablePromise;
}

export async function saveUploadedMedia(input: {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64: string;
}): Promise<void> {
  await ensureUploadedMediaTable();
  await db
    .insert(uploadedMedia)
    .values({
      filename: input.filename,
      mimeType: input.mimeType,
      sizeBytes: input.sizeBytes,
      dataBase64: input.dataBase64,
    })
    .onConflictDoNothing();
}

export async function findUploadedMedia(
  filename: string,
): Promise<{ mimeType: string; dataBase64: string } | null> {
  const rows = await db
    .select({
      mimeType: uploadedMedia.mimeType,
      dataBase64: uploadedMedia.dataBase64,
    })
    .from(uploadedMedia)
    .where(eq(uploadedMedia.filename, filename))
    .limit(1);

  return rows[0] ?? null;
}
